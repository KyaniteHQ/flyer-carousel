import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createRequire } from "node:module";
import { sha256, slideFile } from "./artifacts.mjs";
import { inspectDocument, inspectSlide } from "./inspect.mjs";

const require = createRequire(import.meta.url);
// Fits the common 1080 px wide formats without a resize.
const VIEWPORT = 2400;
// Bound the browser memory one capture can take.
const MAX_SIDE = 8192;
const MAX_AREA = 32_000_000;
// A CSS pixel is 1/96 inch and a PDF point 1/72 inch.
const POINTS_PER_PIXEL = 0.75;
const MAX_THUMBNAIL = { width: 320, height: 480 };
const GUTTER = 16;
const [input, output, ...extra] = process.argv.slice(2);
const doctor = input === "doctor" && !output;

async function capture(browser, source) {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    offline: true,
    serviceWorkers: "block",
    viewport: { width: VIEWPORT, height: VIEWPORT },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const url = "https://render.invalid/source";
  let served = false,
    blocked = false;
  await context.route("**/*", (route) => {
    if (!served && route.request().url() === url) {
      served = true;
      return route.fulfill({
        body: source,
        contentType: "text/html; charset=utf-8",
        headers: {
          "Content-Security-Policy":
            "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'",
        },
      });
    }
    blocked = true;
    return route.abort();
  });
  page.on("console", (message) => {
    if (message.type() === "error") blocked = true;
  });
  await page.goto(url);
  const extent = await page.locator(".slide").evaluateAll((nodes) =>
    nodes.reduce(
      (size, node) => {
        const box = node.getBoundingClientRect();
        return {
          width: Math.max(size.width, Math.ceil(box.width)),
          height: Math.max(size.height, Math.ceil(box.height)),
        };
      },
      { width: innerWidth, height: innerHeight },
    ),
  );
  if (
    extent.width > MAX_SIDE ||
    extent.height > MAX_SIDE ||
    extent.width * extent.height > MAX_AREA
  )
    throw Error(
      "Capture viewport limit exceeded. Use fixed slide sizes up to 8192 px per side and 32 megapixels combined viewport area.",
    );
  if (extent.width > VIEWPORT || extent.height > VIEWPORT)
    await page.setViewportSize(extent);
  // Media queries can change the selected assets and fonts after resizing.
  const slides = await page.evaluate(inspectDocument);
  const session = await context.newCDPSession(page);
  await session.send("DOM.enable");
  await session.send("CSS.enable");
  const { root } = await session.send("DOM.getDocument");
  const { nodeIds } = await session.send("DOM.querySelectorAll", {
    nodeId: root.nodeId,
    selector: ".slide",
  });
  const pngs = [];
  for (const [index, slide] of slides.entries()) {
    const element = page.locator(".slide").nth(index);
    await element.scrollIntoViewIfNeeded();
    const geometry = await element.evaluate(inspectSlide);
    // Chromium reports direct text children only, so include every descendant.
    const nodeId = nodeIds[index];
    const descendants = await session.send("DOM.querySelectorAll", {
      nodeId,
      selector: "*",
    });
    const used = await Promise.all(
      [nodeId, ...descendants.nodeIds].map((id) =>
        session.send("CSS.getPlatformFontsForNode", { nodeId: id }),
      ),
    );
    const families = new Set(
      used.flatMap(({ fonts }) => fonts.map((font) => font.familyName)),
    );
    const file = slideFile(index, slides.length, slide.name);
    Object.assign(slide, geometry, { file, fonts: [...families] });
    pngs.push(
      await element.screenshot({ animations: "disabled", scale: "css" }),
    );
  }
  if (blocked || page.url() !== url)
    throw Error(
      "Offline render blocked a resource or encountered a browser error",
    );
  return { slides, pngs };
}

function thumbnailSize({ width, height }) {
  const scale = Math.min(
    MAX_THUMBNAIL.width / width,
    MAX_THUMBNAIL.height / height,
    1,
  );
  return {
    width: Math.round(width * scale) || 1,
    height: Math.round(height * scale) || 1,
  };
}

function thumbnail(PNG, pixels) {
  const thumb = new PNG(thumbnailSize(pixels));
  for (let y = 0; y < thumb.height; y++)
    for (let x = 0; x < thumb.width; x++) {
      const left = Math.floor((x * pixels.width) / thumb.width);
      const right = Math.floor(((x + 1) * pixels.width) / thumb.width);
      const top = Math.floor((y * pixels.height) / thumb.height);
      const bottom = Math.floor(((y + 1) * pixels.height) / thumb.height);
      const totals = [0, 0, 0, 0];
      for (let row = top; row < bottom; row++)
        for (let col = left; col < right; col++) {
          const offset = (row * pixels.width + col) * 4;
          for (let c = 0; c < 4; c++) totals[c] += pixels.data[offset + c];
        }
      for (let c = 0; c < 4; c++)
        thumb.data[(y * thumb.width + x) * 4 + c] = Math.round(
          totals[c] / ((right - left) * (bottom - top)),
        );
    }
  return thumb;
}

async function artifacts({ slides, pngs }, PNG, PDFDocument) {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  const files = new Map();
  const columns = Math.min(4, Math.ceil(Math.sqrt(slides.length)));
  const sizes = slides.map(thumbnailSize);
  const rowHeight = GUTTER + Math.max(...sizes.map((s) => s.height));
  const colWidth = GUTTER + Math.max(...sizes.map((s) => s.width));
  const sheet = new PNG({
    width: columns * colWidth + GUTTER,
    height: Math.ceil(slides.length / columns) * rowHeight + GUTTER,
  });
  sheet.data.fill(255);
  for (const [i, { width, height, file }] of slides.entries()) {
    const bytes = pngs[i];
    const pixels = PNG.sync.read(bytes);
    if (pixels.width !== width || pixels.height !== height)
      throw Error(file + " has the wrong pixel size");
    const image = await pdf.embedPng(bytes);
    const page = pdf.addPage([
      width * POINTS_PER_PIXEL,
      height * POINTS_PER_PIXEL,
    ]);
    page.drawImage(image, page.getSize());
    const thumb = thumbnail(PNG, pixels);
    PNG.bitblt(
      thumb,
      sheet,
      0,
      0,
      thumb.width,
      thumb.height,
      (i % columns) * colWidth +
        GUTTER +
        Math.floor((colWidth - GUTTER - thumb.width) / 2),
      Math.floor(i / columns) * rowHeight + GUTTER,
    );
    files.set(file, bytes);
  }
  const pdfBytes = await pdf.save();
  const pages = (await PDFDocument.load(pdfBytes)).getPages();
  if (
    pages.length !== slides.length ||
    pages.some(
      (page, i) =>
        page.getWidth() !== slides[i].width * POINTS_PER_PIXEL ||
        page.getHeight() !== slides[i].height * POINTS_PER_PIXEL,
    )
  )
    throw Error("PDF page dimensions or count differ from slides");
  files.set("carousel.pdf", pdfBytes);
  files.set("contact-sheet.png", PNG.sync.write(sheet));
  files.set(
    "alt-text.txt",
    slides.map((s) => s.file + "\t" + s.alt + "\n").join(""),
  );
  return files;
}

async function run() {
  if (!doctor && (!input || !output || extra.length))
    throw Error("Usage: node render.mjs doctor | INPUT.html OUTPUT_DIR");
  const versions = { node: process.version };
  for (const name of ["playwright", "pdf-lib", "pngjs"]) {
    try {
      versions[name] = require(name + "/package.json").version;
    } catch {
      throw Error(
        "Missing " +
          name +
          ". For an installed skill, copy the skill folder outside the project and any plugin cache and run npm ci --omit=dev --ignore-scripts in the copy. In a repository checkout, run npm ci --ignore-scripts at the repository root. Then run doctor again. See docs/rendering.md.",
      );
    }
  }
  const { chromium } = require("playwright");
  const { PNG } = require("pngjs");
  const { PDFDocument } = require("pdf-lib");
  const source = doctor ? null : await readFile(input);
  const browser = await chromium
    .launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
    .catch(() => {
      throw Error(
        "Chromium could not start. Set CHROMIUM_PATH or install the Playwright browser.",
      );
    });
  let result;
  try {
    versions.chromium = browser.version();
    if (doctor) {
      console.log(
        JSON.stringify({
          ready: true,
          versions,
          route: "Playwright reference renderer",
        }),
      );
      return;
    }
    result = await capture(browser, source);
  } finally {
    await browser.close();
  }
  const files = await artifacts(result, PNG, PDFDocument);
  const manifest = {
    sourceSha256: sha256(source),
    renderer: { ...versions, scale: 1 },
    slides: result.slides,
    files: Object.fromEntries(
      [...files].map(([file, bytes]) => [file, sha256(bytes)]),
    ),
  };
  if (sha256(await readFile(input)) !== manifest.sourceSha256)
    throw Error("Input changed during render");
  // Reserve exclusively. An interrupted folder without its final manifest is incomplete.
  await mkdir(output, { mode: 0o700 });
  for (const [file, bytes] of files)
    await writeFile(join(output, file), bytes, { flag: "wx", mode: 0o600 });
  await writeFile(
    join(output, "manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    { flag: "wx", mode: 0o600 },
  );
  console.log(
    "Rendered " +
      manifest.slides.length +
      (manifest.slides.length === 1 ? " slide" : " slides") +
      ". Review the files before delivery.",
  );
}

run().catch((error) => {
  if (doctor)
    console.log(
      JSON.stringify({
        ready: false,
        reason: error.message,
        route: "Use offline HTML or a creative package",
      }),
    );
  else console.error(error.message);
  process.exitCode = 1;
});
