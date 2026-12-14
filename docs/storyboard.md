# Review a storyboard offline

Download [the offline template](../templates/storyboard.html) and open the file in a desktop browser, or [try it online](https://kyanitehq.github.io/flyer-carousel/) first. Photos you add stay in your browser. If a chat gives you code, save everything from `<!doctype html>` through `</html>` as UTF-8 in `storyboard.html`. Leave out Markdown fences. Request a complete replacement if the closing lines are missing.

1. Look at each slide at phone width. Choose **100%** and scroll to inspect the edges, type and details. **Fit** restores the overview.
2. Choose a local JPEG, PNG or WebP, or drop one onto a slide to replace its illustration. On a slide with several slots, drop onto a specific file label. Check the centered crop. A transparent image lets the original artwork show through.
3. Choose **Preview PNG**. The slide now shows the exact PNG behind **Download PNG**. Check the image, line breaks, glyphs and contrast, then download each slide separately. A successful replacement clears the old preview and link. Update alt text separately when the picture changes.
4. Choose **Print / PDF** for the whole set. Use the document page size with no margins, headers or footers. Check the print preview for one complete slide per page. Printing uses the original SVG artwork. You can also use the browser's Print command with JavaScript off.
5. Choose **Save HTML** to keep working later. Open the downloaded copy to verify it before closing the original tab. Changes otherwise last only in this tab. The file includes the entire decoded image for each populated slot, including pixels outside the crop. Keep it private. Share only the reviewed exports.

The template contains no external scripts or requests. Inspect any modified HTML before opening it with private artwork. If a chat preview blocks scripts or downloads, open the saved file directly in a current desktop browser. If PNG rendering fails, retry, use Print, or request a rendered export. If saving is blocked, keep the source file and photos separately. Large photos can make a saved copy very large.

## Adapt the template

Replace the title, heading and contents of `main`. Keep one `article > section > svg` per slide in reading order. Use matching numeric SVG width, height and viewBox dimensions throughout. Set CSS `@page` to those dimensions in pixels. Use an accessible description in each `aria-label`. Edit the SVG text in the file to change wording.

Put all colors, type and geometry directly in the SVG. Use explicit line breaks with positioned text or tspan elements. System fonts can vary across machines. Keep external links, remote fonts and scripts out of the artwork. Escape user text as XML. Use a distinct name for every photo slot within a slide, for example

```html
<image data-slot="Sky" x="0" y="168" width="1080" height="802" preserveAspectRatio="xMidYMid slice"/>
```

Place a complete illustration behind an optional slot and any foreground text after it. If the brief requires a specific photo, mark the draft incomplete until the correct image is present and verified. The template cannot judge product identity or publication readiness.

PNG export draws each SVG to a canvas at its intrinsic size, so arbitrary HTML layouts and page-level styles fall outside it. Compare the PNG with the source and review the printed document separately.
