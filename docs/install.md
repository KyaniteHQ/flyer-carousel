# Install and check Flyer Carousel

Pick one route for each agent. Install in a clean project first. Reload the agent after installation. Ask “Use flyer-carousel to critique this flyer without editing it” or start with doctor.

### Claude Code

```sh
claude plugin marketplace add KyaniteHQ/flyer-carousel
claude plugin install flyer-carousel@kyanitehq
claude plugin list
```

Use `/flyer-carousel:flyer-carousel doctor`. To remove it run `claude plugin uninstall flyer-carousel@kyanitehq`.

### Codex

```sh
codex plugin marketplace add KyaniteHQ/flyer-carousel
codex plugin add flyer-carousel@kyanitehq
codex plugin list -m kyanitehq
```

Select the installed skill from the skills menu or try `$flyer-carousel doctor`. Use the plugin manager to disable or remove it.

### Portable skill

Run `npx skills add KyaniteHQ/flyer-carousel --skill flyer-carousel` and choose your agent. For manual installation download [the portable ZIP](https://github.com/KyaniteHQ/flyer-carousel/releases/latest/download/flyer-carousel-skill.zip) and extract the entire flyer-carousel folder under your host's skills directory. Keep its references and scripts beside SKILL.md. The [release](https://github.com/KyaniteHQ/flyer-carousel/releases/latest) also provides individual plugin archives. Extract each in a separate directory. Check downloaded files against SHA256SUMS.

### Local export

Run `node scripts/render.mjs doctor` inside the installed skill. If dependencies are missing, copy the skill to a separate writable folder and run `npm ci --omit=dev --ignore-scripts` there. Set CHROMIUM_PATH to your local Chromium or run `npx playwright install chromium`. Run doctor again in that folder. Point the agent to that copy for rendering. Avoid modifying plugin caches. See the [input contract](rendering.md) and [revision workflow](../skills/flyer-carousel/reference/production.md).

If your agent cannot launch Chromium, run doctor in your terminal from the skill folder. If it succeeds there, use the [local render commands](rendering.md) in that terminal. If it fails, try the [offline storyboard](storyboard.md).

### What has been exercised

| Route | Evidence and limits |
| --- | --- |
| Local export | Node 24.22.3, Playwright 1.65.2 and Chromium 159 on Linux. PNG, PDF, contact sheet, alt text, digest and ZIP checks. Visual review remains necessary. |
| Portable | Skills 1.10.1 found one local skill. A clean project installation rendered the four-slide example. |
| Claude Code 2.1.346 | Loaded the [v0.1.0](https://github.com/KyaniteHQ/flyer-carousel/releases/tag/v0.1.0) plugin archive with `--plugin-dir` on Linux and exported a two-slide draft with Turkish text to PNG and PDF. |
| Codex CLI 0.177.3 | Installed the v0.1.0 plugin from a local marketplace and audited the two PNGs. The restricted headless session blocked Chromium. Running the packaged renderer in a terminal produced byte-identical slide PNGs and PDF to the Claude Code export. Plugin upgrades remain untested. |
| Full and Lite | Fresh Codex sessions simulated a text-only chat. Full produced a 2,695-token offline HTML flyer with Turkish type. Chromium printed a square page, previewed and downloaded a PNG, then saved and reopened a local photo. Lite returned exact copy, layout, art direction, alt text and assembly steps. These runs do not establish limits for other hosts. |
| Hosted chat and image providers | Claude Artifacts, ChatGPT Canvas, Gemini Canvas, mobile browsers and live paid APIs remain unverified. The [OpenAI](../skills/flyer-carousel/reference/openai.md) and [Gemini](../skills/flyer-carousel/reference/gemini.md) notes are optional references. |

The build reports prompt size with o200k_base and limits Lite to 1,500 tokens. Check the last slide and closing HTML in chat output. Request a smaller complete document or a creative package if the answer ends early. Check the [offline guide](storyboard.md) before loading private art.
