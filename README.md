# Flyer Carousel

Turn a brief and a few images into a flyer or a carousel you can review, revise and export.

[![KyaniteLabs flyer. Three illustrated layers connect a web interface to the hardware underneath. We build web, mobile, device, and AI systems.](examples/01-studio.png)](examples/01-studio.png)

[Use in chat](#use-in-chat) · [Install the skill](#install-the-skill) · [Try the offline storyboard](https://github.com/KyaniteHQ/flyer-carousel/releases/latest/download/storyboard.html)

## Try one brief

> Turn the four stages of a KyaniteLabs project into four portrait slides for a prospective client. Keep these headings in order — First conversation, Plan, Build, Launch and support. Show how an idea becomes a working system. Use the [studio website](https://kyanitelabs.com/) for facts. Show me the storyboard before export.

[![Four KyaniteLabs slides show a conversation, a blueprint, an exploded system and the assembled product.](examples/contact-sheet.png)](examples/README.md)

[Open the PDF](examples/carousel.pdf) · [Read the slide text](examples/alt-text.txt) · [Get individual PNGs and editable artwork](examples/README.md)

## Use in chat

Copy [Full](https://raw.githubusercontent.com/KyaniteHQ/flyer-carousel/main/dist/flyer-carousel.md) for the offline storyboard template or [Lite](https://raw.githubusercontent.com/KyaniteHQ/flyer-carousel/main/dist/flyer-carousel-lite.md) for a shorter prompt. Start a new chat with “Follow these instructions for my brief”, paste one prompt and add your brief. Supply source text directly if the chat can't open links.

The result depends on your chat's tools. You may get finished files, a complete HTML document or a slide-by-slide package for manual assembly. For HTML, save the code as `storyboard.html` and open it locally. [How to add photos, preview PNGs and print](docs/storyboard.md).

## Install the skill

Choose **one** installation per host. With [Vercel Skills](https://github.com/vercel-labs/skills), run this in your project and select your agent.

```sh
npx skills add KyaniteHQ/flyer-carousel --skill flyer-carousel
```

Prefer a native plugin? See [Claude Code, Codex and manual installation](docs/install.md). Restart your agent and ask **“Use flyer-carousel doctor to check what I can export here.”** Design and review work without an image API key. Local PNG and PDF rendering uses [Node.js and Chromium](docs/rendering.md).

## Direct the work

| Ask for | Try saying |
| --- | --- |
| Create | “Give me three cover concepts. Use only my photos.” |
| Review | “Critique the idea, then audit the type and crops. Leave the files alone.” |
| Brand | “Show me the saved brand rules. Use a lighter palette just for this launch.” |
| Adapt | “Recompose slide two as a story. Keep the approved copy exactly.” |
| Export | “Package the approved revision with the PNGs, PDF and alt text.” |
| Doctor | “Check whether this machine can render offline.” |

By default the agent asks about meaningful choices and waits for approval of the set. Say **guided** to review each stage or **autonomous** to see a complete candidate first. You control copy changes, paid calls and where private material may go. Check the actual files before posting.

[Compatibility and setup](docs/install.md) · [Design methods](docs/design-study.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Attribution](ATTRIBUTION.md) · [MIT license](LICENSE)
