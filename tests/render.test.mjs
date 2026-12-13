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
  assert.match(result.stderr, /obscured/i);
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

test("renders a visible price below the initial viewport", (t) => {
  const { run, read } = fixture(t);
  const result = run(
    slide("tall", 3508, '<b style="position:absolute;bottom:15px">85 ₺</b>'),
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(PNG.sync.read(read("01-tall.png")).height, 3508);
  assert.equal(JSON.parse(read("manifest.json")).slides[0].text, "85 ₺");
});
test("checks fonts selected by the expanded capture viewport", (t) => {
  const { run } = fixture(t);
  const result = run(
    "<style>.slide{width:3000px}@media(min-width:2800px){.slide{font-family:AbsentWide12345,serif}}</style>" +
      slide("wide", 216, "Wide"),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing first-choice font AbsentWide12345/i);
});
test("bounds the capture viewport before expanding", (t) => {
  const { run } = fixture(t);
  const result = run(slide("large", 9000, "Large"));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /viewport limit/i);
});
for (const [name, markup] of [
  [
    "mask pattern",
    '<defs><pattern id="p" width="1" height="1"><text>85</text></pattern><mask id="m"><rect width="150" height="150" fill="url(#p)"/></mask></defs><rect width="150" height="150" mask="url(#m)"/>',
  ],
  [
    "styled instance",
    '<defs><g id="label"><text style="display:var(--show,none)">85</text></g></defs><use href="#label" style="--show:inline"/>',
  ],
  [
    "hidden filter primitive",
    '<defs><text id="p">85</text><filter id="f"><feImage href="#p" display="none"/></filter></defs><rect width="150" height="150" filter="url(#f)"/>',
  ],
  [
    "marker",
    '<defs><marker id="m" markerWidth="100" markerHeight="80" markerUnits="userSpaceOnUse"><text x="5" y="20">85 ₺</text></marker></defs><path d="M5 30h20" marker-end="url(#m)"/>',
  ],
  [
    "filter",
    '<defs><text id="price" x="20" y="60">85 ₺</text><filter id="f"><feImage href="#price"/></filter></defs><rect width="180" height="180" filter="url(#f)"/>',
  ],
  [
    "nested use",
    '<defs><text id="price">85 ₺</text><g id="label"><use href="#price"/></g></defs><use href="#label"/>',
  ],
  [
    "linked pattern",
    '<defs><pattern id="a" width="1" height="1"><text>85 ₺</text></pattern><pattern id="b" href="#a"/></defs><rect width="180" height="180" fill="url(#b)"/>',
  ],
  [
    "definition",
    '<defs><text id="unused">Unused</text><text id="price" x="20" y="60">85 ₺</text></defs><use href="#price"/>',
  ],
  [
    "symbol",
    '<symbol id="label"><text x="20" y="60">85 ₺</text></symbol><use href="#label"/>',
  ],
  [
    "pattern",
    '<defs><pattern id="price" width="1" height="1"><text x="20" y="60">85 ₺</text></pattern></defs><rect width="180" height="180" fill="url(#price)"/>',
  ],
])
  test("rejects referenced SVG text in a " + name, (t) => {
    const { run } = fixture(t);
    const result = run(
      slide("price", 216, '<svg width="200" height="200">' + markup + "</svg>"),
    );
    assert.equal(result.status, 1);
    assert.match(result.stderr, /inline.*SVG text/i);
  });
test("renders decorative use and ignores unused text definitions", (t) => {
  const { run, read } = fixture(t);
  const result = run(
    '<svg class="slide" data-name="art" data-alt="Green square" height="216" style="display:block"><defs><mask id="unused-mask"><text>Draft</text></mask><text id="unused">Unused</text><rect id="square" width="120" height="120" fill="lime"/></defs><use href="#square"/></svg>',
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(read("manifest.json")).slides[0].text, "");
  assert.equal(
    PNG.sync.read(read("01-art.png")).data[4 * (216 * 50 + 50) + 1],
    255,
  );
});
test("separates SVG text blocks and tight baselines and collapses source whitespace", (t) => {
  const { run, read } = fixture(t);
  const result =
    run(`<svg class="slide" data-name="price" data-alt="Price" height="216" style="display:block;width:400px">
 <text x="20" y="60" font-size="52"><tspan>Page</tspan><tspan x="20" dy="48">two</tspan></text>
 <text x="20" y="180">Our    price</text><text x="200" y="180">85 ₺</text></svg>`);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    JSON.parse(read("manifest.json")).slides[0].text,
    "Page\ntwo\nOur price\n85 ₺",
  );
});
test("preserves intentional SVG spaces and the tail of a shifted span", (t) => {
  const { run, read } = fixture(t);
  const result = run(
    '<svg class="slide" data-name="spacing" data-alt="Price" height="216" style="display:block"><text x="10" y="40" style="white-space:pre">2  500 ₺</text><text x="10" y="80" xml:space="preserve">3   100 ₺</text><text x="10" y="140">10<tspan dy="-8">2</tspan> units</text><text x="10" y="180"><tspan>Tea</tspan> <tspan>cup</tspan></text></svg>',
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    JSON.parse(read("manifest.json")).slides[0].text,
    "2  500 ₺\n3   100 ₺\n10\n2 units\nTea cup",
  );
});

test("only follows effects reached by visible artwork", (t) => {
  const defs =
    '<defs><marker id="draft"><text>Draft</text></marker><path id="line" marker-end="url(#draft)" d="M0 0h50"/></defs>';
  for (const live of [false, true]) {
    const { run } = fixture(t);
    const result = run(
      slide(
        "art",
        216,
        '<svg width="200" height="200">' +
          defs +
          (live ? '<use href="#line"/>' : '<circle cx="40" cy="40" r="20"/>') +
          "</svg>",
      ),
    );
    assert.equal(result.status, live ? 1 : 0, result.stderr);
    if (live) assert.match(result.stderr, /inline.*SVG text/i);
  }
});

test("ignores explicitly hidden draft groups inside a reused decoration", (t) => {
  const { run } = fixture(t);
  const result = run(
    slide(
      "badge",
      216,
      '<svg width="200" height="200"><defs><g id="badge"><rect width="100" height="100" fill="lime"/><g style="display:none"><text>Draft</text></g></g></defs><use href="#badge"/></svg>',
    ),
  );
  assert.equal(result.status, 0, result.stderr);
});
test("allows both literal and encoded percent signs in local clip paths", (t) => {
  const { run, read } = fixture(t);
  const result = run(
    slide(
      "crop",
      216,
      '<svg width="200" height="200"><defs><clipPath id="crop-50%"><rect width="100" height="200"/></clipPath></defs><rect fill="lime" width="200" height="100" clip-path="url(#crop-50%)"/><rect fill="lime" width="200" height="100" y="100" clip-path="url(#crop-50%25)"/></svg>',
    ),
  );
  assert.equal(result.status, 0, result.stderr);
  const { data } = PNG.sync.read(read("01-crop.png"));
  for (const y of [50, 150]) {
    assert.equal(data[4 * (216 * y + 50) + 1], 255);
    assert.equal(data[4 * (216 * y + 150) + 1], 0);
  }
});
