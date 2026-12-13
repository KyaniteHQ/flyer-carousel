import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { unzipSync } from "fflate";

const scripts = fileURLToPath(new URL("../skill/scripts/", import.meta.url));
const hash = (data) => createHash("sha256").update(data).digest("hex");

test("only the reviewed set ships, with no cross-brand, private or stale files", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "deliver-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (command, ...args) =>
    spawnSync(process.execPath, [join(scripts, command + ".mjs"), ...args], {
      cwd,
      encoding: "utf8",
    });
  const read = (file) => readFileSync(join(cwd, file));
  const write = (file, data) => writeFileSync(join(cwd, file), data);
  const preview = (brand) => {
    const result = run("deliver", brand + ".html", brand);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  };
  const brandA = "MAUVE_82",
    brandB = "CYPRESS_37";
  for (const brand of [brandA, brandB]) {
    const html = ["intro", "price"]
      .map(
        (name) =>
          `<div class="slide" data-name="${name}" data-alt="${brand} ${name}" style="width:240px;height:300px;font:20px sans-serif">${brand} ${name}</div>`,
      )
      .join("");
    write(brand + ".html", html);
    const rendered = run("render", brand + ".html", brand);
    assert.equal(rendered.status, 0, rendered.stderr);
  }
  const source = brandA + ".html",
    manifest = brandA + "/manifest.json";
  const original = read(manifest);
  const first = preview(brandA);
  assert.equal(first.sourceSha256, hash(read(source)));
  assert.equal(first.manifestSha256, hash(original));
  assert.match(first.digest, /^[a-f0-9]{64}$/);
  assert.notEqual(first.digest, preview(brandB).digest);
  const names = [
    "01-intro.png",
    "02-price.png",
    "carousel.pdf",
    "alt-text.txt",
    "contact-sheet.png",
  ];
  assert.deepEqual(first.files, names);
  write(brandA + "/03-discarded.png", read(brandB + "/01-intro.png"));
  write(brandA + "/profile.txt", brandB);
  const ship = (zip = "delivery.zip") =>
    run("deliver", source, brandA, first.digest, zip);
  const result = ship();
  assert.equal(result.status, 0, result.stderr);
  const archive = read("delivery.zip");
  const entries = unzipSync(archive);
  assert.deepEqual(Object.keys(entries), names);
  for (const name of names) {
    assert.deepEqual(Buffer.from(entries[name]), read(brandA + "/" + name));
    assert.equal(Buffer.from(entries[name]).includes(brandB), false);
  }
  assert.ok(Buffer.from(entries["alt-text.txt"]).includes(brandA));
  assert.match(ship().stderr, /exist/i);
  assert.deepEqual(read("delivery.zip"), archive);
  const reject = (reason) => {
    const failed = ship("stale.zip");
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, reason);
    assert.equal(existsSync(join(cwd, "stale.zip")), false);
  };
  const html = read(source);
  write(source, read(brandB + ".html"));
  reject(/source/i);
  write(source, html);
  write(manifest, Buffer.concat([original, Buffer.from("\n")]));
  assert.notEqual(preview(brandA).digest, first.digest);
  reject(/digest/i);
  const altered = JSON.parse(original);
  altered.files["profile.txt"] = hash(brandB);
  write(manifest, JSON.stringify(altered));
  assert.match(run("deliver", source, brandA).stderr, /file list/i);
  write(manifest, original);
  write(brandA + "/02-price.png", read(brandB + "/02-price.png"));
  reject(/02-price\.png/);
});
