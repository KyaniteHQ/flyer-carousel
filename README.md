<h1 align="center"><img src="docs/showcase/cover.png" width="100%" alt="Flyer Carousel"></h1>

<p align="center"><strong>Design flyers and carousels in Claude Code, Codex or chat.</strong></p>

<p align="center">
  <a href="#use-in-chat">Use in chat</a> ·
  <a href="#install-the-skill">Install the skill</a> ·
  <a href="https://github.com/KyaniteHQ/flyer-carousel/releases/latest/download/storyboard.html">Offline storyboard</a> ·
  <a href="docs/showcase/README.md">Cover art</a>
</p>

## From brief to carousel

> Show a prospective client how KyaniteLabs takes a project from the first conversation to launch. Make four portrait slides using the [studio website](https://kyanitelabs.com/) for facts. Give each slide a heading and one sentence. Show me the storyboard first.

<p align="center">
  <a href="examples/01-conversation.png"><img src="examples/01-conversation.png" width="23%" alt="First conversation — two speech bubbles"></a>
  <a href="examples/02-plan.png"><img src="examples/02-plan.png" width="23%" alt="Plan — a chip on a drawing grid"></a>
  <a href="examples/03-build.png"><img src="examples/03-build.png" width="23%" alt="Build — layers of a device"></a>
  <a href="examples/04-launch.png"><img src="examples/04-launch.png" width="23%" alt="Launch and support — the assembled product"></a>
</p>

[Open the PDF](examples/carousel.pdf) · [Read the slide text](examples/alt-text.txt) · [Get the editable artwork](examples/README.md) · [See the single flyer](examples/01-studio.png)

Want a revision? Try “On slide three, make the hardware larger. Keep the copy and every other slide exactly as they are.”

## Use in chat

1. Copy the [Full prompt](https://raw.githubusercontent.com/KyaniteHQ/flyer-carousel/main/dist/flyer-carousel.md) for the storyboard template or [Lite](https://raw.githubusercontent.com/KyaniteHQ/flyer-carousel/main/dist/flyer-carousel-lite.md) for a shorter prompt.
2. Start a new chat with “Follow these instructions for my brief.” Paste the prompt, then add your brief and any photos. Paste source text if the chat can't open links.
3. Review the draft. Ask for changes or approve the whole set for export.

Depending on the tools available, the chat can return finished files, an HTML storyboard or a slide-by-slide plan for manual assembly. Save HTML as `storyboard.html` and open it in your browser to [add photos, preview PNGs and print](docs/storyboard.md).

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

Restart your agent and ask **“Use flyer-carousel doctor to check what I can export here.”** Design and review work without an image API key. The bundled PNG and PDF renderer needs [Node.js and Chromium](docs/rendering.md).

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
