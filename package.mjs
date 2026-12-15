import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile("manifest.json", "utf8"));
const { id, version } = manifest;
if (id !== "agent-marks" || !/^\d+\.\d+\.\d+$/.test(version)) throw Error("Invalid manifest");
execFileSync(process.execPath, ["--test", "checks.test.mjs"], {stdio:"inherit"});
const assets = ["main.js", "manifest.json", "styles.css"];
const folder = "dist/" + id;
await mkdir(folder, {recursive:true});
for (const name of assets) {
  await copyFile(name, "dist/" + name);
  await copyFile(name, folder + "/" + name);
}
const archive = id + "-" + version + ".zip";
await rm("dist/" + archive, {force:true});
execFileSync("zip", ["-X", "-q", archive, ...assets.map(name => id + "/" + name)], {cwd:"dist"});
const sums = [];
for (const name of [...assets, archive]) {
  const hash = createHash("sha256").update(await readFile("dist/" + name)).digest("hex");
  sums.push(hash + "  " + name);
}
await writeFile("dist/SHA256SUMS", sums.join("\n") + "\n");
console.log("Release assets ready in dist/", version);
