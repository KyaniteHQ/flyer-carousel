# Two four-slide carousels

Each PNG is 1080 × 1350. Open a slide below to save it at full size.

| Slide | KyaniteLabs | İzmir Çayı |
| --- | --- | --- |
| 1 | [What if?](01-conversation.png) | [Bir çay?](tea/01-kordon.png) |
| 2 | [Map it out.](02-plan.png) | [Yoldayım.](tea/02-vapur.png) |
| 3 | [First folds.](03-build.png) | [Demli mi?](tea/03-dem.png) |
| 4 | [Lift off.](04-launch.png) | [Kalsana.](tea/04-sohbet.png) |
| Full set | [PDF](carousel.pdf) · [Preview](contact-sheet.png) · [Alt text](alt-text.txt) | [PDF](tea/carousel.pdf) · [Preview](tea/contact-sheet.png) · [Alt text](tea/alt-text.txt) |

The [KyaniteLabs](https://kyanitelabs.com/) campaign follows a paper plane from the drawing board to open sky. It keeps the studio’s diamond, cobalt blue and Geist type. The [standalone flyer](01-studio.png) shows the studio’s software and hardware work.

İzmir Çayı is a fictional tea brand. Two friends make plans for tea on the Kordon. Their conversation runs through all four slides in Turkish. Warm inks, serif headlines and a ferry crossing the bay take their cues from vintage travel posters.

## Make your own version

1. Edit the headlines, captions, alt text and styles in [carousels.mjs](carousels.mjs). The separate flyer lives in [studio.mjs](studio.mjs).
2. To change the pictures, replace the [flight](flight.png) or [tea](tea/izmir.png) artwork. Each sheet contains four equal landscape pictures in a two-by-two grid, read left to right, then top to bottom. Keep the 3:2 sheet ratio.
3. From the repository root, run `npm ci --ignore-scripts`, set up [Chromium](../docs/rendering.md) and run `npm run examples`. This replaces the example exports and prints the location of the editable HTML and render manifests.
4. If the third flight slide changes, run `node docs/showcase/preview.mjs` to refresh the README cover.

The two artwork sheets were generated with OpenAI image generation for these examples. Rendering works locally with the supplied files. The tea headlines use the browser’s serif font and may vary across platforms. See the font licenses for [Geist](geist-LICENSE) and [Geist Mono](geist-mono-LICENSE). The Kyanite identity belongs to [KyaniteHQ](https://github.com/KyaniteHQ).
