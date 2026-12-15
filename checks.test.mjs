import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const manifest = JSON.parse(read("manifest.json"));
const source = read("main.js");
const host = { Plugin: class {}, Modal: class {}, PluginSettingTab: class {}, getLanguage: () => "en" };
const context = { module: {}, require: name => name === "obsidian" ? host : {} };
const { messages, appLanguage, formatMarks } = runInNewContext(
  source + "\n;({ messages, appLanguage, formatMarks })", context
);

test("release metadata and desktop requirement", () => {
  assert.equal(manifest.id, "agent-marks");
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.equal(manifest.version, JSON.parse(read("package.json")).version);
  assert.equal(JSON.parse(read("versions.json"))[manifest.version], manifest.minAppVersion);
  assert.equal(manifest.isDesktopOnly, true);
  assert(manifest.description.length <= 250 && manifest.description.endsWith("."));
  assert.match(read("LICENSE"), /MIT License/);
});

test("locale detection and complete translations", () => {
  for (const [code, result] of Object.entries({
    "zh": "zh-CN", "zh-Hans": "zh-CN", "zh_TW": "zh-TW", "zh-Hant": "zh-TW",
    "zh-HK": "zh-TW", "ja-JP": "ja", "en-US": "en", "fr": "en"
  })) assert.equal(appLanguage(code), result);
  for (const locale of Object.values(messages)) {
    assert.deepEqual(Object.keys(locale).sort(), Object.keys(messages.en).sort());
    assert(Object.values(locale).every(value => value.trim()));
  }
});

test("copy localizes old reading marks without changing excerpts or comments", () => {
  const mark = { path:"Notes/Plan.md", scope:"L4–L7 所在段落", text:"α\n\n**β**", comment:"保留格式" };
  const english = formatMarks([mark], messages.en);
  assert(english.includes("Notes/Plan.md · L4–L7 paragraph (rendered selection)"));
  assert(english.includes("> α\n> \n> **β**\n\nComment\n保留格式"));
  assert(!english.includes("所在段落"));
  assert(formatMarks([mark], messages.ja).includes("該当段落"));
});

test("fresh installs and legacy marks follow Obsidian unless a preference was saved", async () => {
  for (const [data, expected] of [
    [null, "en"],
    [{marks:[]}, "en"],
    [{marks:[{comment:"旧批注"}]}, "en"],
    [{marks:[], settings:{language:"zh-CN"}}, "zh-CN"],
    [{marks:[], settings:{language:"ja"}}, "ja"]
  ]) {
    const plugin = new context.module.exports();
    plugin.loadData = async () => data;
    const stop = new Error("settings initialized");
    plugin.addSettingTab = () => { throw stop; };
    await assert.rejects(plugin.onload(), error => error === stop);
    assert.equal(plugin.ui, messages[expected]);
  }
});
