# Contributing

Use Node.js 22 or newer. Run `npm ci --ignore-scripts` and set up [Chromium](docs/rendering.md).

Edit the source in workflows/, skill/, templates/, scripts/ or docs/. The shared creative rules live in workflows/core.md. Run `npm run build` and include the regenerated skills/, plugins/, dist/ and marketplace manifests. Keep local dependencies outside generated directories.

Run `npm test` and `npm run release`. Set PDFTOPPM to the path of Poppler's pdftoppm to include PDF raster comparisons. CI checks the tracked distribution before rebuilding examples. For visual changes, run `npm run examples`, inspect actual files at phone size and full size, and describe the difference. Use [behavior checks](docs/behavior.md) for instruction changes.

Use original or licensed public test material. Include attribution and permissions. Keep personal profiles, paid calls and private client inputs out of tests and reports. Document what you ran and any untested hosts.
