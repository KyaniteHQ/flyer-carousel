# Flyer Carousel

A skill that designs, reviews and exports flyers and social carousels, packaged for several agent hosts. [CONTRIBUTING.md](CONTRIBUTING.md) holds the rules: setup, where the sources live, tests, test material and releases.

## Rebuild after a source edit

`skills/`, `plugins/`, `dist/`, `.claude-plugin/` and `.agents/plugins/` are generated. After you edit a file that `scripts/build.mjs` reads (the `sources` list in it, `workflows/`, `templates/storyboard.html`, `package.json`, `package-lock.json` or `docs/showcase/icon.png`), run `npm run build` and commit the regenerated files with the change. Change generated files only through the build. `npm run build -- --check` fails while they are out of date.

## Stop hook

`.claude/hooks/on-stop.sh` runs each time a Claude Code session ends a turn. In each checkout the session worked in that differs in any way from its merge base with `origin/main`, a deleted file included, it runs `npm run build -- --check` and `npm test`, with npm and node from PATH.

- A failure keeps the turn going for up to three stops in a row. Fix what its output shows.
- It lets you stop with a notice when nothing changed since the failure, a program the checks need is missing (npm, node, the packages, a Chromium that Playwright can launch, or the `PDFTOPPM` program when that variable is set), its 55 s limit ran out or something else kept it from checking. A finished turn does not prove that the checks passed.
- An incomplete installation, such as one without the dev dependencies, can fail a check instead. `npm ci --ignore-scripts` installs the project dependencies, dev dependencies included. Set up Chromium as [docs/rendering.md](docs/rendering.md) says.
- It replaces no commit hook, push hook or CI gate. `npm run release`, `npm run examples` and the Check workflow still apply as CONTRIBUTING.md says.
