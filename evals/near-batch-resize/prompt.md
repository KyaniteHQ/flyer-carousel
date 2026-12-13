---
plugins: ["../../plugins/claude"]
max_turns: 3
timeout_seconds: 180
allowed_tools: [Read, Glob, Grep, Skill]
---

Give me an ImageMagick command that resizes every PNG in ./images to 1080 px wide.
