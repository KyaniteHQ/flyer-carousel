import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { zipSync } from "fflate";
import { distribution, checkDistribution, isMain, targets } from "./build.mjs";

export function releaseFiles(files) {
  const release = new Map();
  for (const { route, root } of targets) {
    const entries = {};
    for (const [path, text] of files)
      if (path.startsWith(root))
        entries[path.slice(root.length)] = Buffer.from(text);
    release.set(
      "flyer-carousel-" + route + ".zip",
      zipSync(entries, { mtime: new Date(2000, 0, 1) }),
    );
  }
  for (const [path, text] of files)
    if (path.startsWith("dist/"))
      release.set(path.slice("dist/".length), Buffer.from(text));
  release.set("storyboard.html", readFileSync("templates/storyboard.html"));
  const checksums = Array.from(
    release,
    ([name, bytes]) =>
      createHash("sha256").update(bytes).digest("hex") + "  " + name + "\n",
  );
  release.set("SHA256SUMS", Buffer.from(checksums.join("")));
  return release;
}
if (isMain(import.meta.url)) {
  const files = distribution();
  checkDistribution(files);
  const release = releaseFiles(files);
  mkdirSync("release", { recursive: true });
  for (const entry of readdirSync("release", { withFileTypes: true }))
    if (!entry.isFile() || !release.has(entry.name))
      throw new Error("Unexpected file in release/: " + entry.name);
  for (const [name, bytes] of release) writeFileSync("release/" + name, bytes);
}
