# Contributing

Use Node.js 22 or newer. Run `npm ci --ignore-scripts` and set up [Chromium](docs/rendering.md).

Edit the source in workflows/, skill/, templates/, scripts/ or docs/. The shared creative rules live in workflows/core.md. The build packages only the files listed in `sources` in scripts/build.mjs, so list a new skill file there. The Claude package leaves out agents/. Link with plain inline Markdown, `[text](path)` without a title, that resolves in the checkout. The build rewrites each such link for the package, including one inside a code example, and fails when its target is not packaged. Run `npm run build` and include the regenerated skills/, plugins/, dist/ and marketplace manifests. Keep local dependencies outside generated directories.

Run `npm test` and `npm run release`. Set PDFTOPPM to the path of Poppler's pdftoppm to include PDF raster comparisons. CI checks the tracked distribution before rebuilding examples. For visual changes, run `npm run examples`, inspect actual files at phone size and full size, and describe the difference. Use [behavior checks](docs/behavior.md) for instruction changes. Recheck the dated notes in skill/reference/placements.md, openai.md and gemini.md at least every three months and update their check dates.

Use original or licensed public test material. Include attribution and permissions. Commit a PNG as pixel data only. Re-encode generated artwork to drop metadata such as a C2PA manifest, and say in the README beside it how it was made. Keep personal profiles, paid calls and private client inputs out of tests and reports. Document what you ran and any untested hosts.

## Releases

Use Conventional Commits in squash titles. A `fix:` bumps the patch version and a `feat:` bumps the minor version. Breaking changes bump the minor version before 1.0 and the major version afterward. Documentation, tests, CI and chores alone do not start a release.

[Release Please](https://github.com/googleapis/release-please-action) maintains one release PR from pushes to main. Review the changelog, version and **Check** result on its latest commit. Squash-merge the release PR with its generated title and keep the `autorelease: pending` label. That merge authorizes the tag, GitHub Release and uploads. This project does not publish to npm.

The Node strategy updates the root package and lockfile. The release manifest tracks the released version. Keep the extra files in [the configuration](release-please-config.json) in sync with the generator. Each packaged lockfile needs both its top-level version and its root package entry. The prompt headings carry version markers for Release Please. Run `npm run build -- --check` to confirm the release PR matches the generator.

Enable “Allow GitHub Actions to create and approve pull requests” in the repository’s Actions settings. The workflow uses the repository token. It creates the tag and a draft release, then publishes after verifying every upload. It explicitly dispatches **Check** on the release branch because bot-created events may skip CI. If needed, run **Check** manually on that branch.

For an interrupted upload, open **Actions → Release Please → Run workflow** on main. Check that exactly one release or draft exists for the tag. Enter the existing tag, for example `v0.1.0`. This rebuilds the tagged revision, verifies existing files by SHA-256 and uploads only missing assets. A digest mismatch stops the job. Investigate before replacing any published file. The job removes only empty GitHub starter placeholders for expected files after rechecking their state. Other conflicts need inspection. Recovery leaves drafts unpublished. After a successful repair, verify the tag and asset list before publishing the draft from GitHub. Leave the tag blank to run normal release automation.
