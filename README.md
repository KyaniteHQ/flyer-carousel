<h1 align="center"><img src="docs/showcase/cover.png" width="100%" alt="Flyer Carousel"></h1>

<p align="center"><strong>Design flyers and carousels in Claude Code, Codex or chat.</strong></p>

<p align="center"><a href="https://skills.sh/kyanitehq/flyer-carousel"><img src="https://skills.sh/b/kyanitehq/flyer-carousel" alt="Flyer Carousel on skills.sh"></a></p>

<p align="center">
  <a href="#use-in-chat">Use in chat</a> ·
  <a href="#install-the-skill">Install the skill</a> ·
  <a href="https://kyanitehq.github.io/flyer-carousel/">Try the storyboard</a> ·
  <a href="docs/showcase/README.md">Cover art</a>
</p>

## Two briefs, two carousels

| KyaniteLabs · From idea to launch | İzmir Çayı · Tea on the waterfront |
| --- | --- |
| [![Four stages of a project told through a cobalt paper airplane, from a drawing to flight](examples/contact-sheet.png)](examples/carousel.pdf) | [![Four Turkish tea posters showing sunset on the bay, the ferry, a fresh pour and two friends sharing tea](examples/tea/contact-sheet.png)](examples/tea/carousel.pdf) |
| [Open PDF](examples/carousel.pdf) · [Slide text](examples/alt-text.txt) | [Open PDF](examples/tea/carousel.pdf) · [Slide text](examples/tea/alt-text.txt) |

[Download individual slides and edit the examples](examples/README.md) · [See the standalone flyer](examples/01-studio.png)

The paper plane and tea pictures were made with OpenAI image generation. Without an image tool, the agent can draw illustrations in code, as in the standalone flyer.

Try the first brief with your own studio.

> Show a prospective client how we take a project from the first conversation to launch. Use a blue paper airplane to connect four portrait slides. Give each slide a headline and one sentence. Show me the storyboard first.

For a revision, try “Zoom in on the fold on slide three. Keep the copy and every other slide exactly as they are.”

## Use in chat

1. Open the [Full prompt](https://github.com/KyaniteHQ/flyer-carousel/blob/main/dist/flyer-carousel.md) for the storyboard template or [Lite](https://github.com/KyaniteHQ/flyer-carousel/blob/main/dist/flyer-carousel-lite.md) for a shorter prompt. Copy it with **Copy raw file** at the top right of the file.
2. Start a new chat with “Follow these instructions for my brief.” Paste the prompt, then add your brief and any photos. Paste source text if the chat can't open links.
3. Review the draft. Ask for changes or approve the whole set for export.

Depending on the tools available, the chat can return finished files, an HTML storyboard or a slide-by-slide plan for manual assembly. Save HTML as `storyboard.html` and open it in your browser to [add photos, preview PNGs and print](docs/storyboard.md). You can [try the storyboard](https://kyanitehq.github.io/flyer-carousel/) in your browser first.

## Install the skill

Choose one installation per agent. For [Vercel Skills](https://github.com/vercel-labs/skills), run this in your project and select your agent.

```sh
npx skills add KyaniteHQ/flyer-carousel --skill flyer-carousel
```

For the native Claude Code plugin, use this command instead.

```sh
claude plugin install flyer-carousel --marketplace KyaniteHQ/flyer-carousel
```

[Codex plugin](docs/install.md#codex) · [Claude Code setup and removal](docs/install.md#claude-code) · [Manual installation](docs/install.md#portable-skill)

Restart your agent and ask **“Use flyer-carousel doctor to check what I can export here.”** Design and review work without an image API key.

PNG and PDF export uses a bundled renderer. It needs Node.js 22 or later, Chromium and a one-time setup in its own folder. Your agent can do this for you and asks before installing anything. To set it up yourself on macOS or Linux, run

```sh
curl -fLO https://github.com/KyaniteHQ/flyer-carousel/releases/latest/download/flyer-carousel-skill.zip &&
unzip flyer-carousel-skill.zip -d ~/flyer-carousel-renderer &&
cd ~/flyer-carousel-renderer/flyer-carousel &&
npm ci --omit=dev --ignore-scripts &&
npx playwright install chromium &&
node scripts/render.mjs doctor
```

If you already have Chromium, skip the Playwright download and set `CHROMIUM_PATH` to its absolute path. When doctor reports `"ready":true`, tell your agent to render from that folder. See [renderer details](docs/rendering.md).

## What you can ask for

| Operation | Try saying |
| --- | --- |
| Create | “Give me three cover concepts. Use only my photos.” |
| Review | “Critique the idea, then audit the type and crops. Leave the files alone.” |
| Brand | “Show me the saved brand rules. Use a lighter palette just for this launch.” |
| Adapt | “Recompose slide two as a story. Keep the approved copy exactly.” |
| Export | “Package the approved revision with the PNGs, PDF and alt text.” |
| Doctor | “Check whether this machine can render offline.” |

By default the agent asks about meaningful choices and waits for you to approve the set. Say **guided** to review each stage or **autonomous** to see a complete candidate first. You control copy changes, paid calls and where private material may go. Check the actual files before posting.

## More

[Compatibility and setup](docs/install.md) · [Design methods](docs/design-study.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Attribution](ATTRIBUTION.md) · [MIT license](LICENSE)
