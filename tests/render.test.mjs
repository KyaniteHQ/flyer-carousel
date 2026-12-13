import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PDFDocument } from "pdf-lib";
import { PNG } from "pngjs";

const cli = fileURLToPath(
  new URL("../skill/scripts/render.mjs", import.meta.url),
);
const slide = (name, height, body) =>
  `<section class="slide" data-name="${name}" data-alt="Description of ${name}" style="height:${height}px">${body}</section>`;
const css = `<style>
.slide { position:relative; width:216px; margin:15px; background:red; font:18px sans-serif }
.slide:last-child { background:blue }
footer { position:absolute; inset:auto 0 0; height:5px; background:lime }
</style>`;

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), "render-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  return {
    cwd,
    run(html, env = {}) {
      if (html) writeFileSync(join(cwd, "input.html"), css + html);
      const args = html ? ["input.html", "out"] : ["doctor"];
      return spawnSync(process.execPath, [cli, ...args], {
        cwd,
        env: { ...process.env, ...env },
        encoding: "utf8",
      });
    },
    read: (file) => readFileSync(join(cwd, "out", file)),
  };
}

test("doctor probes Chromium without modifying the project and respects an invalid explicit path", (t) => {
  const { cwd, run } = fixture(t);
  const doctor = run();
  assert.equal(doctor.status, 0, doctor.stderr);
  assert.equal(JSON.parse(doctor.stdout).ready, true);
  const missing = run(null, { CHROMIUM_PATH: join(cwd, "absent") });
  assert.equal(JSON.parse(missing.stdout).ready, false);
  assert.deepEqual(readdirSync(cwd), []);
});

test("renders mixed slide sizes in order with edge markers, Turkish copy and immutable hashes", async (t) => {
  const { read, run, cwd } = fixture(t);
  const html =
    slide("cover", 216, "İğde<footer></footer>") +
    slide("details", 270, "<div><span>Ayça</span></div><footer></footer>") +
    slide("story", 384, "Çığ<footer></footer>");
  const result = run(html);
  assert.equal(result.status, 0, result.stderr);
  const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
  const manifest = JSON.parse(read("manifest.json"));
  assert.equal(
    manifest.sourceSha256,
    digest(readFileSync(join(cwd, "input.html"))),
  );
  assert.deepEqual(
    manifest.slides.map((s) => s.text),
    ["İğde", "Ayça", "Çığ"],
  );
  assert.ok(manifest.slides.every((s) => s.fonts.length));
  const names = ["01-cover.png", "02-details.png", "03-story.png"];
  const heights = [216, 270, 384];
  assert.deepEqual(
    Object.keys(manifest.files).sort(),
    [...names, "carousel.pdf", "alt-text.txt", "contact-sheet.png"].sort(),
  );
  for (const [file, hash] of Object.entries(manifest.files))
    assert.equal(hash, digest(read(file)));
  for (const [i, name] of names.entries()) {
    const { data, width, height } = PNG.sync.read(read(name));
    assert.deepEqual([width, height], [216, heights[i]]);
    assert.deepEqual(
      [...data.slice((width - 1) * 4, width * 4)],
      i === 2 ? [0, 0, 255, 255] : [255, 0, 0, 255],
    );
    assert.deepEqual([...data.slice(-4)], [0, 255, 0, 255]);
  }
  assert.match(
    String(read("alt-text.txt")),
    /Description of cover.*Description of details.*Description of story/s,
  );
  const sheet = PNG.sync.read(read("contact-sheet.png"));
  assert.deepEqual([sheet.width, sheet.height], [480, 816]);
  assert.deepEqual(
    [...sheet.data.slice(4 * (80 * 480 + 80), 4 * (80 * 480 + 81))],
    [255, 0, 0, 255],
  );
  const pdf = await PDFDocument.load(read("carousel.pdf"));
  assert.deepEqual(
    pdf.getPages().map((page) => page.getSize()),
    heights.map((h) => ({ width: 162, height: h * 0.75 })),
  );
  if (process.env.PDFTOPPM) {
    const raster = spawnSync(
      process.env.PDFTOPPM,
      ["-png", "-r", "96", "out/carousel.pdf", "page"],
      { cwd, encoding: "utf8" },
    );
    assert.equal(raster.status, 0, raster.stderr);
    for (const [i, name] of names.entries()) {
      const { data, width, height } = PNG.sync.read(
        readFileSync(join(cwd, "page-" + (i + 1) + ".png")),
      );
      const expected = PNG.sync.read(read(name));
      assert.deepEqual([width, height], [expected.width, expected.height]);
      assert.deepEqual(
        data.slice((width - 1) * 4, width * 4),
        expected.data.slice((width - 1) * 4, width * 4),
      );
      assert.deepEqual(data.slice(-4), expected.data.slice(-4));
    }
  }
  const previous = read("manifest.json");
  assert.notEqual(run(slide("new", 216, "Replacement")).status, 0);
  assert.deepEqual(read("manifest.json"), previous);
});

for (const [reason, body, diagnostic] of [
  ["scripts", "<script>document.body.remove()</script>", /static/i],
  [
    "external images",
    '<img src="https://example.invalid/photo.png">',
    /image|offline/i,
  ],
  [
    "corrupt backgrounds",
    '<div style="background:url(data:image/png;base64,AAAA)">A</div>',
    /image/i,
  ],
  [
    "unavailable fonts",
    `<div style="font-family:'Absent123456', sans-serif">A</div>`,
    /font/i,
  ],
  [
    "clipped copy",
    '<div style="width:10px;overflow:hidden">Overflow</div>',
    /clip|overflow/i,
  ],
  [
    "obscured price",
    '<b>$49</b><div style="position:absolute;inset:0;background:white"></div>',
    /obscured/i,
  ],
  [
    "scaled slides",
    "<style>.slide {transform:scale(.5)}</style>A",
    /scale|transform/i,
  ],
])
  test(`rejects ${reason} without a completed export`, (t) => {
    const { cwd, run } = fixture(t);
    const result = run(slide("test", 216, body));
    assert.equal(result.status, 1);
    assert.match(result.stderr, diagnostic);
    assert.equal(existsSync(join(cwd, "out")), false);
  });

test("renders a root SVG beside HTML and records its text", (t) => {
  const { run, read } = fixture(t);
  const result = run(
    slide("one", 216, "Page one") +
      '<svg class="slide" data-name="two" data-alt="Second" width="216" height="216" style="display:block"><defs><text>Unused</text></defs><text x="20" y="60"><tspan>Page</tspan><tspan x="20" dy="25">two</tspan></text><foreignObject y="120" width="180" height="50"><div>Book now</div></foreignObject></svg>',
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    JSON.parse(read("manifest.json")).slides[1].text,
    "Page\ntwo\nBook now",
  );
});
test("renders a mask defined in the same SVG", (t) => {
  const { run, read } = fixture(t);
  const result = run(
    slide(
      "mask",
      216,
      '<svg width="200" height="200"><defs><mask id="half"><rect width="100" height="200" fill="white"/></mask></defs><rect width="200" height="200" fill="lime" style="mask-image:url(#half)"/></svg>',
    ),
  );
  assert.equal(result.status, 0, result.stderr);
  const { data } = PNG.sync.read(read("01-mask.png"));
  assert.equal(data[4 * (216 * 50 + 50) + 1], 255);
  assert.equal(data[4 * (216 * 50 + 150) + 1], 0);
});

test("blocks an offline stylesheet import", (t) => {
  const { run } = fixture(t);
  const result = run(
    "<style>@import url(https://example.invalid/a.css);</style>" +
      slide("import", 216, "Offline"),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /offline render blocked/i);
});
test("never silently skips a covered price below the initial viewport", (t) => {
  const { run } = fixture(t);
  const result = run(
    slide(
      "tall",
      3508,
      '<b style="position:absolute;bottom:15px">85 ₺</b><div style="position:absolute;bottom:0;width:100%;height:100px;background:white"></div>',
    ),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /obscured|outside/i);
});
test("rejects a masked price even if its geometry fits", (t) => {
  const { run } = fixture(t);
  const result = run(
    slide(
      "masked",
      216,
      '<svg width="200" height="200"><defs><mask id="zero"><rect width="200" height="200" fill="black"/></mask></defs><text x="40" y="60" mask="url(#zero)">85 ₺</text></svg>',
    ),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /mask/i);
});
test("rejects missing local masks", (t) => {
  const { run } = fixture(t);
  const result = run(
    slide("missing", 216, '<div style="mask-image:url(#missing)">Price</div>'),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /mask|image/i);
});
test("embedded face loads and is used on rendered text", (t) => {
  const { run, read } = fixture(t);
  const font = readFileSync(
    new URL(
      "../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
      import.meta.url,
    ),
  ).toString("base64");
  const result = run(
    "<style>@font-face{font-family:Studio;src:url(data:font/woff2;base64," +
      font +
      ")}</style>" +
      slide("studio", 216, '<b style="font-family:Studio">Sample</b>'),
  );
  assert.equal(result.status, 0, result.stderr);
  assert.ok(
    JSON.parse(read("manifest.json")).slides[0].fonts.includes("Geist"),
  );
});
