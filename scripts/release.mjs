import { createHash } from "node:crypto";
import {
  realpathSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";

import { fileURLToPath } from "node:url";
import { zipSync } from "fflate";
import { distribution, checkDistribution } from "./build.mjs";

export function releaseFiles(files) {
  const release = new Map();
  for (const [route, prefix] of [
    ["skill", "skills/"],
    ["claude", "plugins/claude/"],
    ["codex", "plugins/codex/"],
  ]) {
    const entries = {};
    for (const [path, text] of files)
      if (path.startsWith(prefix))
        entries[path.slice(prefix.length)] = Buffer.from(text);
    release.set(
      "flyer-carousel-" + route + ".zip",
      zipSync(entries, { mtime: new Date(2000, 0, 1) }),
    );
  }
  for (const name of ["flyer-carousel.md", "flyer-carousel-lite.md"])
    release.set(name, Buffer.from(files.get("dist/" + name)));
  release.set("storyboard.html", readFileSync("templates/storyboard.html"));
  const checksums = Array.from(
    release,
    ([name, bytes]) =>
      createHash("sha256").update(bytes).digest("hex") + "  " + name + "\n",
  );
  release.set("SHA256SUMS", Buffer.from(checksums.join("")));
  return release;
}
if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const files = distribution();
  checkDistribution(files);
  const release = releaseFiles(files);
  mkdirSync("release", { recursive: true });
  for (const entry of readdirSync("release", { withFileTypes: true }))
    if (!entry.isFile() || !release.has(entry.name))
      throw new Error("Unexpected file in release/: " + entry.name);
  for (const [name, bytes] of release) writeFileSync("release/" + name, bytes);
}
