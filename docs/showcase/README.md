# Inside the cover

[![Flyer Carousel with a paper airplane, a tea poster and a sunrise study](cover.png)](cover.png)

| Artwork | Source |
| --- | --- |
| **Build** · A silver clip holds the folds of a paper plane. | [Four-slide KyaniteLabs carousel](../../examples/README.md) |
| **İzmir Çayı** · A glass of tea frames the sunset over the bay. The name and price are illustrative. | [Editable SVG](tea.svg) |
| **Dawn** · A pale sun rises behind two hills. | [Offline storyboard](../../templates/storyboard.html) |

The cover uses [Geist](../../examples/geist-LICENSE). To rebuild it, follow the [Chromium setup](../rendering.md) and run `node docs/showcase/preview.mjs` from the repository root after `npm ci --ignore-scripts`. The illustration and storyboard use system fonts, so their lettering can vary across machines.

[`icon.png`](icon.png) is the Claude Code plugin icon. It was generated with OpenAI image generation, and the build copies it into the plugin.
