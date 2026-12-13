import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import { PDFDocument } from "pdf-lib";

const template = new URL("../templates/storyboard.html", import.meta.url).href;
const pixel = (png, x, y) => [
  ...png.data.subarray((y * png.width + x) * 4, (y * png.width + x) * 4 + 3),
];

test("offline storyboard prints without JS and downloads the reviewed pixels after edits", async (t) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => browser.close());
  for (const javaScriptEnabled of [false, true]) {
    const context = await browser.newContext({
      offline: true,
      javaScriptEnabled,
      viewport: { width: 360, height: 780 },
    });
    const page = await context.newPage();
    page.setDefaultTimeout(4000);
    const traffic = [];
    page.context().on("request", (r) => {
      if (/^https?:/.test(r.url())) traffic.push(r.url());
    });
    const control = await context.newPage();
    await control.goto("https://control.invalid").catch(() => {});
    await control.close();
    assert.deepEqual(traffic.splice(0), ["https://control.invalid/"]);
    await page.goto(template);
    const slides = page.locator("article svg");
    assert.equal(await slides.count(), 2);
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= 360));
    const pdf = await PDFDocument.load(
      await page.pdf({ preferCSSPageSize: true }),
    );
    assert.equal(pdf.getPageCount(), 2);
    for (const p of pdf.getPages())
      assert.ok(
        Math.abs(p.getWidth() - 810) < 1 &&
          Math.abs(p.getHeight() - 1012.5) < 1,
      );
    assert.deepEqual(traffic, []);
    if (!javaScriptEnabled) continue;
    const card = page.locator("article").first();
    const input = card.locator("input");
    const preview = card.getByText("Preview PNG", { exact: true });
    const link = card.locator("a[download]");
    const download = async (button) => {
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        button.click(),
      ]);
      return file;
    };
    const photo = new PNG({ width: 4, height: 4 });
    photo.data.fill(255);
    await input.setInputFiles({
      name: "wrong.png",
      mimeType: "image/png",
      buffer: Buffer.from("bad"),
    });
    await card.getByText(/try another/i).waitFor();
    await input.setInputFiles({
      name: "private.png",
      mimeType: "image/png",
      buffer: PNG.sync.write(photo),
    });
    await card.getByText(/updated/i).waitFor();
    await page.evaluate(() => {
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function () {
        CanvasRenderingContext2D.prototype.drawImage = draw;
        throw Error("test");
      };
    });
    await preview.click();
    await card.getByText(/retry/i).waitFor();
    await preview.click();
    const img = card.locator("img");
    await img.waitFor();
    await card.getByText("100%").click();
    assert.equal(await img.evaluate((el) => el.clientWidth), 1080);
    const file = await download(link);
    const bytes = await readFile(await file.path());
    assert.deepEqual(
      bytes,
      Buffer.from((await img.getAttribute("src")).split(",")[1], "base64"),
    );
    const png = PNG.sync.read(bytes);
    assert.deepEqual([png.width, png.height], [1080, 1350]);
    assert.deepEqual(pixel(png, 540, 560), [255, 255, 255]);
    const oldPhoto = await card.locator("image").getAttribute("href");
    photo.data.fill(0);
    for (let i = 3; i < photo.data.length; i += 4) photo.data[i] = 255;
    await card.evaluate(
      (el, bytes) => {
        const transfer = new DataTransfer();
        transfer.items.add(
          new File([new Uint8Array(bytes)], "new.png", { type: "image/png" }),
        );
        el.dispatchEvent(new DragEvent("drop", { dataTransfer: transfer }));
      },
      [...PNG.sync.write(photo)],
    );
    await link.waitFor({ state: "hidden" });
    assert.equal(await img.count(), 0);
    await preview.click();
    await img.waitFor();
    const currentPreview = await img.getAttribute("src");
    page.once("dialog", async (dialog) => {
      assert.match(dialog.message(), /full/i);
      await dialog.accept();
    });
    const copy = await download(page.getByText("Save HTML"));
    const html = await readFile(await copy.path(), "utf8");
    assert.ok(oldPhoto && currentPreview);
    assert.ok(!html.includes(oldPhoto) && !html.includes(currentPreview));
    assert.doesNotMatch(html, /<a [^>]*download=/i);
    for (const type of ["dragover", "drop"])
      assert.ok(
        await page.evaluate(
          (t) =>
            !document.body.dispatchEvent(
              new DragEvent(t, { bubbles: true, cancelable: true }),
            ),
          type,
        ),
      );
    const savedPath = (await copy.path()) + ".html";
    await copy.saveAs(savedPath);
    await page.goto(pathToFileURL(savedPath).href);
    await preview.click();
    const saved = PNG.sync.read(
      await readFile(await (await download(link)).path()),
    );
    assert.deepEqual(pixel(saved, 540, 560), [0, 0, 0]);
    assert.deepEqual(traffic, []);
  }
});
