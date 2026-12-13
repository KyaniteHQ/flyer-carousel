import { lstatSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { zipSync } from "fflate";
import { sha256, slideFile } from "./artifacts.mjs";

function readRegular(path) {
  if (!lstatSync(path).isFile())
    throw Error("Expected a regular file: " + path);
  return readFileSync(path);
}

function orderedFiles({ slides, files }) {
  if (!Array.isArray(slides) || !slides.length)
    throw Error("Missing slide list");
  const names = new Set();
  const ordered = slides.map(({ name, file }, index) => {
    if (
      typeof name !== "string" ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) ||
      names.has(name) ||
      file !== slideFile(index, slides.length, name)
    )
      throw Error(
        "Unexpected slide filename or order at position " + (index + 1),
      );
    names.add(name);
    return file;
  });
  ordered.push("carousel.pdf", "alt-text.txt", "contact-sheet.png");
  if (
    !files ||
    Object.keys(files).length !== ordered.length ||
    ordered.some((name) => !Object.hasOwn(files, name))
  )
    throw Error("Manifest file list differs from the delivery set");
  return ordered;
}

function deliver(args) {
  const [source, dir, approved, output] = args;
  if (args.length !== 2 && (args.length !== 4 || !/\.zip$/i.test(output)))
    throw Error(
      "Usage: node deliver.mjs SOURCE.html RENDER_DIR [DIGEST NEW.zip]",
    );
  const raw = readRegular(join(dir, "manifest.json"));
  const manifest = JSON.parse(raw);
  const sourceSha256 = sha256(readRegular(source));
  if (sourceSha256 !== manifest.sourceSha256)
    throw Error("Source changed. Render and review the new revision.");
  const manifestSha256 = sha256(raw);
  const digest = sha256(sourceSha256 + ":" + manifestSha256);
  const files = orderedFiles(manifest);
  if (output && approved !== digest)
    throw Error("Digest mismatch. Review this revision before delivery.");
  const entries = {};
  for (const file of files) {
    const bytes = readRegular(join(dir, file));
    if (sha256(bytes) !== manifest.files[file])
      throw Error("Changed artifact: " + file);
    // Package the exact bytes just checked, even if another render starts.
    if (output) entries[file] = bytes;
  }
  if (output) {
    const archive = zipSync(entries, { level: 0 });
    if (
      sha256(readRegular(source)) !== sourceSha256 ||
      sha256(readRegular(join(dir, "manifest.json"))) !== manifestSha256
    )
      throw Error("Source or manifest changed during delivery");
    writeFileSync(output, archive, { flag: "wx", mode: 0o600 });
  }
  console.log(JSON.stringify({ digest, sourceSha256, manifestSha256, files }));
}

try {
  deliver(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
