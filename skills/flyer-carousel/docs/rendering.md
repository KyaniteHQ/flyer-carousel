# Render static slides locally

Rendering needs Node.js 22 or later, Chromium and the packages in `package-lock.json`. Install the packages beside that lock file. For an installed skill, copy the skill directory to a writable folder the user approves, outside the project and the plugin cache, and run `npm ci --omit=dev --ignore-scripts` in that copy. In a repository checkout, run `npm ci --ignore-scripts` at the root. Keep private artwork and output outside the installation.

Use a compatible local Chromium executable by setting `CHROMIUM_PATH` to its absolute path. Otherwise Playwright looks for its matching browser. If you choose to download that browser separately, run `npx playwright install chromium` after installing the packages.

Run these commands from the skill directory. That is the installed skill, its writable copy once the packages are there, or `skill/` in a checkout.

```sh
node scripts/render.mjs doctor
node scripts/render.mjs /path/to/revision.html /path/to/new-export
```

Doctor checks dependencies and launches a temporary browser. It installs nothing and writes no project files. It prints JSON with `ready`, a route and either versions or a reason for failure. If unavailable, use compatible existing automation, offline interactive HTML or a creative package. Report any checks you could not run.

## Input

Provide one trusted UTF-8 static HTML file. Put each design in a separate `.slide` in reading order. Give it a unique lowercase slug in `data-name` and a descriptive single line in `data-alt`. Specify a font, whole-pixel positions and fixed integer outer dimensions. Use a generic family or embed licensed fonts with data URLs. Embed images the same way. Leave out scripts, event handler attributes and external stylesheets, which the renderer rejects. Avoid animations, transforms on the slide, overlapping slides, lazy loading and viewport-relative sizing. Place decorations that bleed inside an overflow-hidden wrapper. Keep essential words as visible text.

```html
<!doctype html>
<meta charset="utf-8" />
<style>
  .slide {
    box-sizing: border-box;
    width: 1080px;
    height: 1350px;
    padding: 96px;
    background: white;
    color: black;
    font: 72px sans-serif;
  }
</style>
<section class="slide" data-name="cover" data-alt="Open studio on Saturday">
  Open studio on Saturday
</section>
```

The renderer serves the input from memory to an offline browser context with page scripts disabled. Its content policy permits inline styles, data images and data fonts. It blocks network requests. Use the separate offline template for image editing and print controls. Treat browser rendering as a local processing step for reviewed files, not a sandbox for hostile documents.

## Results and identity

The parent directory must exist. Choose a new output directory each time. The renderer reserves it exclusively after capture and writes the manifest last. An interrupted run can leave an incomplete directory. Ignore it and retry under a fresh name. Preserve approved exports.

- Numbered PNGs such as `01-cover.png` follow document order at one pixel per CSS pixel. Renaming or reordering slides changes filenames.
- `carousel.pdf` embeds those PNGs, one per page at 96 pixels per inch. It contains raster text. Keep the HTML for editing.
- `contact-sheet.png` shows the sequence in reading order. `alt-text.txt` pairs each filename with its description, separated by a tab.
- `manifest.json` records SHA-256 of the original HTML bytes, runtime versions, slide metadata, extracted text, actual font families and SHA-256 of each output except the manifest. Moving identical bytes preserves hashes. Changing the source requires a new render and review. Keep this record private. Its text may include client material.

A slide can also be a root SVG with numeric dimensions. Set it to display as a block and align it to whole pixels. Define decorative masks in the same document. Keep text outside masks and clip paths so hidden words cannot pass a geometry check. Inline the words from a referenced `<symbol>`, `<use>`, pattern, marker or filter as visible `<text>` elements. Chromium paints these references without exposing the individual text instances to the inspector, so the renderer rejects text-bearing references. Decorative shapes can still use local references. Unused definitions do not contribute to the copy record. Extracted root SVG text follows source order, collapses ordinary whitespace, preserves explicit spacing with `white-space: pre` or `xml:space="preserve"` and starts a new line for separate text elements or changed baselines. Compare the result with the actual image.

The inspection viewport starts at 2400 × 2400 CSS pixels and expands once to accommodate the widest and tallest slides. To bound memory use, the renderer limits that viewport to 8192 pixels per side and 32 million pixels in area. A mix of wide and tall slides can exceed the area limit even if each slide fits separately. Split these formats into separate renders. Fonts and assets are checked at the final viewport. Keep slide dimensions fixed across media queries.

## What still needs review

The renderer checks image decoding, declared font loading, first-choice family availability, slide geometry, common clipping and text-center obstructions. It reads back PNG dimensions and PDF page sizes. These checks can flag intentional overlaps or miss partial occlusion, unsupported glyphs, fallback within a family, transparency and complex CSS. Inspect the artwork when a check flags a problem.

Check font coverage for the entire language and currency in use. The Latin subset in the studio example does not cover every Turkish glyph. Compare the manifest’s actual families with the intended typefaces and inspect fallback characters.

Review the actual PNGs and rasterized PDF pages at full size and at 390 and 360 CSS pixels wide. Compare exact copy, order, counts, crops, glyphs, contrast, edge markers, safe areas and intended destination dimensions against the brief. Check alt text separately. Mark uncertain measurements as pending. A successful render grants no approval.
