# From a first call to a running system

[Flyer, 1600 × 800](01-studio.png) · [Four-page PDF](carousel.pdf) · [Alt text](alt-text.txt)

The flyer introduces the studio's work in one sentence. The carousel explains its process to someone considering a project. Each 1080 × 1350 slide has a stage name and one supporting sentence.

| Stage | Illustration |
| --- | --- |
| [First conversation](01-conversation.png) | Two speech bubbles |
| [Plan](02-plan.png) | A chip on a drawing grid |
| [Build](03-build.png) | The interface and its hardware separated into layers |
| [Launch and support](04-launch.png) | The same layers joined together |

## Example brand profile

For this campaign use the [KyaniteLabs](https://kyanitelabs.com/) service description and project stages. Keep the blue diamond, near-black field, bright type and compact domain sign-off. Use Geist for the message and Geist Mono for navigation. The illustrations and copy are original interpretations of the studio's work. The identity belongs to [KyaniteHQ](https://github.com/KyaniteHQ).

## Rebuild

Edit [studio.mjs](studio.mjs) to change the words, drawings or layout. From the repository root run `npm ci`, set up [Chromium](../docs/rendering.md), then run `npm run examples`. This replaces the published examples in your working copy and prints the directory containing self-contained editable HTML and manifests. Font rendering can vary by browser and platform.

The artwork uses inline SVG and CSS. No generated photography or external assets are fetched during rendering. The locally embedded font files come from [Geist](https://github.com/vercel/geist-font) via Fontsource. See the SIL Open Font Licenses for [Geist](geist-LICENSE) and [Geist Mono](geist-mono-LICENSE).
