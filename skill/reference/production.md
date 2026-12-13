# Production

Use a private project directory for one brand. Read its manifest.json when resuming. Confirm the selected revision and compare its input hashes with current files. When the user names one HTML file and no manifest exists, that file is the selected revision as it stands. Render it into a new directory under exports/ beside it, such as exports/r001/. Never reuse assets from a different project by default.

## Save a revision

Keep immutable revisions/r001/, revisions/r002/ and separate exports/r001/ directories. In each revision save the brief, copy locks, placement, asset rights, editable artwork and a record of parent, selected modes, source hashes, dependencies by slide, approvals and pending checks. Include fonts, shared styles, referenced originals and renderer settings in dependencies. Write a complete new revision before switching the active pointer in the project manifest. Keep the last approved pointer separate. Roll back by selecting a prior intact revision and rechecking its dependencies.

A corrected fact, changed asset or different render setting invalidates every dependent approval and output. Resolve a shared correction that would change an out-of-scope slide with the user. Never silently deliver a mix. Rebuild a complete set in a new directory. On interruption keep the old set and remove only disposable files you created.

## Render and inspect

Work from the skill directory with absolute paths to the project. Prefer available compatible automation. The reference route is the bundled renderer. The [HTML contract](../../docs/rendering.md) holds its setup and input rules. Run doctor before setup. Ask permission before installing packages or a browser.

Write the input to that contract with unnumbered data-name slugs. Use a script to embed files. Keep text in flow within positioned areas. Run these commands with real paths.

```sh
node scripts/render.mjs doctor
node scripts/render.mjs "$SOURCE" "$OUTPUT"
node scripts/deliver.mjs "$SOURCE" "$OUTPUT"
```

Inspect the actual numbered PNGs, PDF pages, alt text and overview using [Review](review.md). Compare extracted words with locked copy and inspect the visible glyphs. Record evidence, unresolved limitations and the returned digest. Show the reviewed set. Label draft files and wait where the mode requires it. The digest identifies bytes. It cannot grant approval.

## Deliver

After confirming scope, current inputs and approval status, use the recorded digest for a requested full bundle.

```sh
node scripts/deliver.mjs "$SOURCE" "$OUTPUT" "$DIGEST" "$NEW_ZIP"
```

For a smaller request share only the requested checked files from the verified list. Keep private inputs, source, profiles and old outputs separate. Log version, selected files, hashes, checks and approval status in the project. Never send files externally without permission.
