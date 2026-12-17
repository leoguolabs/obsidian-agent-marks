import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, writeFile, copyFile, rm, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright-core";

const profile = await mkdtemp(join(tmpdir(), "agent-marks-"));
const existing = process.env.OBSIDIAN_TEST_VAULT;
const vault = existing ? resolve(existing) : join(profile, "vault");
const id = "agent-marks";
const directory = join(vault, ".obsidian/plugins", id);
const folder = existing ? "标记验证-" + basename(profile) : "Notes";
const notes = ["甲", "乙"].map(name => folder + "/" + name + ".md");
const samples = ["# 第一篇\n\n相同的句子\n\n第二处：相同的句子\n\n阅读测试 **粗体** 和 [链接](https://example.invalid) 结束\n\n| 甲 | 乙 |\n| --- | --- |\n| 相同值 | 相同值 |\n\n甲 &amp; 乙\n", "# 第二篇\n\n测试第二份文件\n下一行文字\n"];
let child, browser, page;
try {
  if (!existing) {
    await mkdir(directory, {recursive: true});
    // Exercise migration from the Chinese-only format without using personal notes.
    await writeFile(join(directory, "data.json"), JSON.stringify({
      marks: [{path: notes[0], scope: "L3–L3 所在段落", text: "相同的句子", comment: "旧批注"}]
    }));
    await writeFile(join(vault, ".obsidian/community-plugins.json"), JSON.stringify([id]));
  }
  for (const name of ["manifest.json", "main.js", "styles.css"]) {
    const source = new URL(name, import.meta.url);
    if (!existing) await copyFile(source, join(directory, name));
    assert.deepEqual(await readFile(join(directory, name)), await readFile(source));
  }
  const update = process.env.OBSIDIAN_UPDATE_ASAR;
  if (update) await copyFile(update, join(profile, basename(update)));
  await mkdir(join(vault, folder));
  for (const [i, note] of notes.entries()) await writeFile(join(vault, note), samples[i]);
  await writeFile(join(profile, "obsidian.json"), JSON.stringify({
    vaults: { a812d5f3871bf111: { path: vault, ts: Date.now(), open: true } }
  }));
  child = spawn("/Applications/Obsidian.app/Contents/MacOS/Obsidian", [
    "--user-data-dir=" + profile, "--remote-debugging-address=127.0.0.1", "--remote-debugging-port=0"
  ], {stdio: "ignore"});
  let port;
  for (let i = 0; i < 100 && !port; i++) {
    await delay(200);
    port = (await readFile(join(profile, "DevToolsActivePort"), "utf8").catch(() => "")).split("\n")[0];
  }
  assert(port);
  browser = await chromium.connectOverCDP("http://127.0.0.1:" + port);
  page = browser.contexts()[0].pages().find(p => p.url().startsWith("app://obsidian.md/"));
  page.setDefaultTimeout(8000);
  await page.waitForFunction(() => window.app?.workspace?.layoutReady);
  console.log(await page.title(), vault);
  const trust = page.getByRole("button", {name: "Trust author and enable plugins"});
  if (await trust.isVisible()) {
    await trust.click();
    await page.waitForFunction(() => activeWindow.document.title.startsWith("Settings"));
    await page.evaluate(() => app.setting.close());
  }
  await page.bringToFront();
  await page.evaluate(async ({id, vault, existing}) => {
    if (app.vault.adapter.getBasePath() !== vault) throw Error("Wrong vault");
    await app.plugins.loadManifests();
    if (!app.plugins.getPlugin(id)) await app.plugins.enablePlugin(id);
    if (app.plugins.getPlugin(id).marks.length && existing) throw Error("Test requires an empty marks list");
    window.testLeaf = app.workspace.getLeaf("tab");
  }, {id, vault, existing});
  const press = name => page.getByRole("button", {name, exact:true}).click();
  if (!existing) {
    await page.getByText("Marks · 1", {exact:true}).click();
    await page.getByText("旧批注", {exact:true}).waitFor();
    await press("Copy all");
    const legacy = execFileSync("/usr/bin/pbpaste", {encoding:"utf8"});
    assert(legacy.includes("paragraph (rendered selection)") && legacy.includes("Comment\n旧批注"));
    await press("Clear");
    await press("Confirm clear all");
    console.log("PASS English default with old Chinese data and localized clipboard");
  }
  await page.evaluate(id => { window.testLanguage = app.plugins.getPlugin(id).settings.language; }, id);
  // Run the remaining selection fixtures with explicit Simplified Chinese labels.
  await page.evaluate(id => {
    const plugin = app.plugins.getPlugin(id);
    plugin.settings.language = "zh-CN";
    plugin.updateLanguage();
  }, id);
  async function openNote(file, mode) {
    await page.evaluate(async ({ file, mode }) => {
      await testLeaf.setViewState({type:"markdown", active:true, state:{file, mode, source:false}});
      app.workspace.setActiveLeaf(testLeaf);
    }, {file, mode});
  }
  async function dragText(selector, text) {
    const line = page.locator(".workspace-leaf.mod-active " + selector).filter({hasText:text}).last();
    await line.waitFor();
    await line.scrollIntoViewIfNeeded();
    await line.click({trial:true});
    const rect = await line.evaluate((element, text) => {
      const node = element.firstChild;
      const range = document.createRange();
      range.setStart(node, node.textContent.indexOf(text));
      range.setEnd(node, node.textContent.indexOf(text) + text.length);
      return range.getBoundingClientRect().toJSON();
    }, text);
    const y = rect.y + rect.height / 2;
    await page.mouse.move(rect.x + 1, y);
    await page.mouse.down();
    await page.mouse.move(rect.right - 1, y, {steps:12});
    await page.mouse.up();
    await press("标记");
  }
  const input = page.locator(".am-input");
  async function selectReading(start, end, command = false) {
    await start.waitFor();
    await end.waitFor();
    const finish = await end.elementHandle();
    await start.evaluate((element, finish) => {
      const selection = window.getSelection();
      selection.setBaseAndExtent(element, 0, finish, finish.childNodes.length);
      finish.dispatchEvent(new MouseEvent("mouseup", {bubbles:true}));
    }, finish);
    if (command) {
      await page.keyboard.press("Meta+p");
      await page.locator(".prompt-input").fill("Agent Marks: 标记选中文字");
      await page.locator(".suggestion-item").filter({hasText:"标记选中文字"}).first().click();
    } else {
      await press("标记");
    }
    await input.waitFor();
  }
  const preview = page.locator(".workspace-leaf.mod-active .markdown-preview-view");
  if (process.env.OBSIDIAN_READING_NOTE) {
    const file = process.env.OBSIDIAN_READING_NOTE;
    const original = await readFile(join(vault, file), "utf8");
    await openNote(file, "preview");
    const heading = preview.locator("h1,h2,h3").first();
    await selectReading(heading, heading);
    assert((await page.locator(".am-location").innerText()).startsWith(file + " · L"));
    assert(original.includes(await page.locator(".am-quote").textContent()));
    await press("取消");
    const target = process.env.OBSIDIAN_READING_LINES;
    if (target) {
      const [start, end] = target.split("-").map(Number);
      const lines = original.replace(/\r\n?/g, "\n").split("\n");
      await page.evaluate(line => testLeaf.view.previewMode.applyScroll(line), start - 1);
      const paragraph = line => preview.locator("p").filter({hasText:lines[line - 1].slice(0,16)}).first();
      // Drag over wrapped paragraphs exactly as in the desktop reading view.
      await page.setViewportSize({width:1720, height:1200});
      const firstParagraph = paragraph(start);
      const lastParagraph = paragraph(end);
      await firstParagraph.waitFor();
      await lastParagraph.waitFor();
      await firstParagraph.evaluate(el => el.scrollIntoView({block:"center", behavior:"instant"}));
      await lastParagraph.click({trial:true});
      const edge = (paragraph, first) => paragraph.evaluate((el, first) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const rects = Array.from(range.getClientRects());
        const rect = first ? rects[0] : rects.at(-1);
        return {x:first ? rect.left + 1 : rect.right - 1, y:rect.top + rect.height / 2};
      }, first);
      const a = await edge(firstParagraph, true);
      const b = await edge(lastParagraph, false);
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(b.x, b.y, {steps:25});
      await page.mouse.up();
      await press("标记");
      await input.waitFor();
      const quote = await page.locator(".am-quote").textContent();
      assert(quote === lines.slice(start - 1, end).join("\n"), "Reading quote differs from source");
      const location = await page.locator(".am-location").innerText();
      assert(location.endsWith(`L${start}:C1–L${end}:C${lines[end - 1].length + 1}`));
      await press("取消");
      console.log("PASS 真实报告多段原文和行列逐字核对", target);
    }
    assert.equal(original === await readFile(join(vault, file), "utf8"), true);
    console.log("PASS 已有笔记阅读视图标记，取消后原文未变");
  }
  await openNote(notes[0], "preview");
  const paragraphs = preview.locator("p");
  await selectReading(paragraphs.nth(0), paragraphs.nth(1));
  assert.equal(await page.locator(".am-quote").textContent(), "相同的句子\n\n第二处：相同的句子");
  assert((await page.locator(".am-location").innerText()).endsWith("L3:C1–L5:C10"));
  await press("取消");
  const mixed = paragraphs.filter({hasText:"阅读测试"});
  await selectReading(mixed, mixed, true);
  assert.equal(await page.locator(".am-quote").textContent(), "阅读测试 **粗体** 和 [链接](https://example.invalid) 结束");
  await press("取消");
  const cells = preview.locator("td").filter({hasText:"相同值"});
  await selectReading(cells.last(), cells.last());
  assert((await page.locator(".am-location").innerText()).endsWith("L11:C9–L11:C12"));
  await press("取消");
  const entity = paragraphs.filter({hasText:"甲 & 乙"});
  await selectReading(entity, entity);
  assert.equal(await page.locator(".am-quote").textContent(), "甲 & 乙");
  assert((await page.locator(".am-location").innerText()).includes("L13–L13 所在段落"));
  await press("临时复制");
  const plain = execFileSync("/usr/bin/pbpaste", {encoding:"utf8"});
  assert.equal(plain, notes[0] + " · L13–L13 所在段落（阅读选文）\n\n原文\n> 甲 & 乙");
  await page.getByText("AI 标记 · 0", {exact:true}).waitFor();
  await selectReading(entity, entity);
  await input.fill("请解释这段");
  await press("保存并复制全部");
  const fallback = execFileSync("/usr/bin/pbpaste", {encoding:"utf8"});
  assert(fallback.includes("所在段落（阅读选文）") && fallback.includes("甲 & 乙") && fallback.includes("请解释这段"));
  await page.getByText("AI 标记 · 1", {exact:true}).click();
  await press("清空");
  await press("确认清空全部");
  await page.locator(".modal").waitFor({state:"hidden"});
  console.log("PASS 阅读跨段、粗体与链接、阅读命令、重复表格单元格、转义字符选文复制");
  await dragText(".markdown-preview-view p", "相同的句子");
  await input.fill("为什么重复？");
  await press("保存");
  await page.evaluate(id => app.plugins.getPlugin(id).pending, id);
  const savedData = await readFile(join(directory, "data.json"), "utf8");
  await selectReading(paragraphs.nth(0), paragraphs.nth(1));
  await input.fill("请比较这两段。");
  await press("临时复制");
  const once = execFileSync("/usr/bin/pbpaste", {encoding:"utf8"});
  assert.equal(once, notes[0] + " · L3:C1–L5:C10\n\n原文\n> 相同的句子\n> \n> 第二处：相同的句子\n\n批注\n请比较这两段。");
  await page.getByText("AI 标记 · 1", {exact:true}).waitFor();
  await page.evaluate(id => app.plugins.getPlugin(id).pending, id);
  assert.equal(await readFile(join(directory, "data.json"), "utf8"), savedData);
  console.log("PASS 临时复制跨段选文、空批注、已保存标记及磁盘数据不变");
  await openNote(notes[1], "source");
  await dragText(".cm-line", "测试第二份文件");
  await input.fill("请精简这句话");
  await press("保存并复制全部");
  const copied = execFileSync("/usr/bin/pbpaste", {encoding:"utf8"});
  assert(copied.includes(notes[0] + " · L5:C5–L5:C10\n\n原文\n> 相同的句子\n\n批注\n为什么重复？"));
  assert(copied.includes(notes[1] + " · L3:C1–L3:C8\n\n原文\n> 测试第二份文件\n\n批注\n请精简这句话"));
  assert(!copied.includes(vault));
  assert(!copied.includes("请比较这两段。"));
  console.log("PASS 阅读模式重复句定位、编辑模式、跨文件汇总和 macOS 剪贴板");
  await page.evaluate(async id => {
    await app.plugins.getPlugin(id).pending;
    await app.plugins.disablePlugin(id);
    await app.plugins.enablePlugin(id);
  }, id);
  await page.getByText("AI 标记 · 2", {exact:true}).click();
  await page.locator(".am-row").first().getByText("编辑").click();
  await input.focus();
  await page.keyboard.press("Meta+a");
  await page.keyboard.press("Meta+v");
  assert.equal(await input.inputValue(), copied);
  console.log("PASS 实际粘贴与剪贴板内容逐字一致");
  await input.fill("请说明原因");
  await press("保存");
  await page.locator(".am-row").last().getByText("移除").click();
  await press("复制全部");
  const revised = execFileSync("/usr/bin/pbpaste", {encoding:"utf8"});
  assert(revised.includes("请说明原因") && !revised.includes(notes[1]));
  await press("清空");
  await press("确认清空全部");
  await page.locator(".modal").waitFor({state:"hidden"});
  await page.evaluate(() => {
    const editor = testLeaf.view.editor;
    editor.focus();
    editor.setSelection({line:2,ch:2}, {line:3,ch:3});
    if (!app.commands.executeCommandById("agent-marks:add")) throw Error("Command unavailable");
  });
  await input.fill("跨行测试");
  await input.press("Meta+Enter");
  await page.locator(".am-input").waitFor({state:"hidden"});
  const multiline = execFileSync("/usr/bin/pbpaste", {encoding:"utf8"});
  assert(multiline.includes(notes[1] + " · L3:C3–L4:C4\n\n原文\n> 第二份文件\n> 下一行\n\n批注\n跨行测试"));
  console.log("PASS 跨行选区、命令面板及快捷键");
  await page.getByText("AI 标记 · 1", {exact:true}).click();
  await press("清空");
  await press("确认清空全部");
  await page.evaluate(id => app.plugins.getPlugin(id).pending, id);
  assert.deepEqual(JSON.parse(await readFile(join(directory,"data.json"),"utf8")).marks, []);
  for (const [i, note] of notes.entries()) assert.equal(await readFile(join(vault,note),"utf8"),samples[i]);
  console.log("PASS 重新加载、编辑、移除、复制、清空、原文未变");
  if (!existing) {
    await page.evaluate(async id => {
      await app.setting.open();
      app.setting.openTabById(id);
    }, id);
    await page.waitForFunction(() => activeWindow.document.querySelectorAll(".vertical-tab-content .dropdown").length >= 2);
    const settings = browser.contexts().flatMap(context => context.pages()).at(-1);
    settings.setDefaultTimeout(5000);
    const dropdowns = settings.locator(".vertical-tab-content select:visible");
    for (const [locale, label] of [["zh-TW", "介面語言"], ["ja", "表示言語"], ["en", "Interface language"]]) {
      await dropdowns.first().selectOption(locale);
      await settings.getByText(label, {exact:true}).waitFor();
    }
    await dropdowns.nth(1).selectOption("ja");
    await settings.locator(".vertical-tab-content .checkbox-container:visible").last().click();
    await page.evaluate(() => app.setting.close());
    await page.bringToFront();
    await page.getByText("Marks · 0", {exact:true}).waitFor();
    await page.evaluate(() => {
      const editor = testLeaf.view.editor;
      editor.focus();
      editor.setSelection({line:2,ch:0}, {line:2,ch:7});
      app.commands.executeCommandById("agent-marks:add");
    });
    await input.fill("One-off question");
    await press("Copy once");
    const japanese = execFileSync("/usr/bin/pbpaste", {encoding:"utf8"});
    assert.equal(japanese, notes[1] + " · L3:C1–L3:C8\n\n引用\n> 测试第二份文件\n\nコメント\nOne-off question");
    await page.getByText("Marks · 0", {exact:true}).waitFor();
    await page.evaluate(() => {
      const editor = testLeaf.view.editor;
      editor.focus();
      editor.setSelection({line:2,ch:0}, {line:2,ch:7});
      app.commands.executeCommandById("agent-marks:add");
    });
    await input.fill("How would you translate this into English?");
    if (process.env.CAPTURE_DEMO) {
      await page.mouse.move(1, 1);
      await page.locator(".modal").screenshot({path:"images/mark.png"});
    }
    await press("Save and copy all");
    await page.getByText("Marks · 1", {exact:true}).waitFor();
    await page.evaluate(id => app.plugins.getPlugin(id).pending, id);
    const data = JSON.parse(await readFile(join(directory, "data.json"), "utf8"));
    assert.equal(data.settings.remember, false);
    assert.equal(data.marks.length, 0);
    const translated = execFileSync("/usr/bin/pbpaste", {encoding:"utf8"});
    assert(translated.includes("引用\n> 测试第二份文件") && translated.includes("コメント\nHow would you translate this into English?"));
    console.log("PASS language settings, independent clipboard language, session-only marks");
  }
} catch (error) {
  if (page) console.log(await page.locator(".notice,.am-location,.am-bubble,.modal-title").allTextContents().catch(() => []));
  throw error;
} finally {
  if (page) await page.evaluate(async ({id,folder}) => {
    if (!window.testLeaf) return;
    testLeaf.detach();
    const plugin = app.plugins.getPlugin(id);
    if (plugin && window.testLanguage && plugin.settings.language !== window.testLanguage) {
      plugin.settings.language = window.testLanguage;
      plugin.changed();
      await plugin.pending;
    }
    if (plugin?.marks.some(m => m.path.startsWith(folder + "/"))) {
      plugin.marks = plugin.marks.filter(m => !m.path.startsWith(folder + "/"));
      plugin.changed();
      await plugin.pending;
    }
  }, {id,folder}).catch(() => {});
  await browser?.close();
  if (child && child.exitCode === null) {
    child.kill();
    await once(child, "exit");
  }
  for (const [i, note] of notes.entries()) {
    const path = join(vault, note);
    if (await readFile(path,"utf8").catch(() => null) === samples[i]) await rm(path);
  }
  await rmdir(join(vault, folder)).catch(() => {});
  await rm(profile,{recursive:true,force:true});
}
