import {
  realpathSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
} from "node:fs";
import { dirname, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { encode } from "gpt-tokenizer/encoding/o200k_base";

const read = (path) => readFileSync(path, "utf8");
const json = (value) => JSON.stringify(value, null, 2) + "\n";
export const isMain = (url) =>
  process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(url);

const { name } = JSON.parse(read("package.json"));
const roots = [
  "skills",
  "plugins",
  "dist",
  ".agents/plugins",
  ".claude-plugin",
];
// One package per host. `invoke` is how that host's users call the skill.
export const targets = [
  { route: "skill", root: "skills/", invoke: name, codex: true },
  {
    route: "claude",
    root: "plugins/claude/",
    invoke: "/" + name + ":" + name,
    // Claude Code reads this field. The Agent Skills spec that other hosts
    // validate against rejects it.
    frontmatter:
      'argument-hint: "[create|review|brand|adapt|export|doctor] [brief]"',
  },
  { route: "codex", root: "plugins/codex/", invoke: "$" + name, codex: true },
];
// Every packaged file is named here: its source, then its place in a package.
// Nothing else in the checkout can ship, and a missing source fails the build.
const sources = new Map([
  ["skill/SKILL.src.md", "SKILL.md"],
  ["workflows/core.md", "reference/creative.md"],
  ...[
    "LICENSE",
    "ATTRIBUTION.md",
    "templates/storyboard.html",
    "docs/rendering.md",
    "docs/storyboard.md",
  ].map((path) => [path, path]),
  ...[
    "SOURCES.md",
    "agents/openai.yaml",
    "reference/assets.md",
    "reference/brand-profile.md",
    "reference/direction.md",
    "reference/gemini.md",
    "reference/openai.md",
    "reference/placements.md",
    "reference/production.md",
    "reference/review.md",
    "scripts/artifacts.mjs",
    "scripts/deliver.mjs",
    "scripts/inspect.mjs",
    "scripts/render.mjs",
  ].map((path) => ["skill/" + path, path]),
]);

// Rewrites inline links, [text](path), to resolve from the packaged location.
// A relative link fails the build when its target is not in the package.
function relink(text, from, to, placed) {
  return text.replace(/\]\((?![a-z]+:|#)([^)#]+)/g, (_, href) => {
    const target = placed.get(posix.join(posix.dirname(from), href));
    if (!target) throw new Error(from + " links outside the package: " + href);
    return "](" + posix.relative(posix.dirname(to), target);
  });
}

export function distribution() {
  const files = new Map();
  const pkg = JSON.parse(read("package.json"));
  const { version } = pkg;
  delete pkg.devDependencies;
  delete pkg.scripts;
  const lock = JSON.parse(read("package-lock.json"));
  delete lock.packages[""].devDependencies;
  for (const [path, item] of Object.entries(lock.packages))
    if (item.dev) delete lock.packages[path];
  const core = read("workflows/core.md").trim();
  if (!core) throw new Error("Empty creative workflow");
  for (const { root, invoke, codex, frontmatter } of targets) {
    const base = root + (root === "skills/" ? "" : "skills/") + name + "/";
    // agents/ holds Codex interface metadata.
    const local = new Map(
      [...sources].filter(([, to]) => codex || !to.startsWith("agents/")),
    );
    for (const [from, to] of local) {
      let text = read(from);
      if (to.endsWith(".md")) text = relink(text, from, to, local);
      if (to === "SKILL.md") {
        text = text.replaceAll("{{invoke}}", () => invoke);
        if (frontmatter)
          text = text.replace("\n---\n", () => "\n" + frontmatter + "\n---\n");
      }
      files.set(base + to, text);
    }
    files.set(base + "package.json", json(pkg));
    files.set(base + "package-lock.json", json(lock));
  }
  const description = "Design, review and export flyers and social carousels.";
  const owner = { name: "KyaniteHQ" };
  const manifest = { name, version, description };
  files.set(
    "plugins/claude/.claude-plugin/plugin.json",
    json({ ...manifest, author: owner, license: pkg.license }),
  );
  // Claude's plugin directory lists the plugin with this icon.
  files.set(
    "plugins/claude/.claude-plugin/icon.png",
    readFileSync("docs/showcase/icon.png"),
  );
  files.set(
    "plugins/codex/plugin.json",
    json({
      $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
      ...manifest,
    }),
  );
  files.set(
    ".claude-plugin/marketplace.json",
    json({
      name: "kyanitehq",
      owner,
      metadata: { description },
      plugins: [{ name, source: "./plugins/claude", description }],
    }),
  );
  files.set(
    ".agents/plugins/marketplace.json",
    json({
      name: "kyanitehq",
      interface: { displayName: "KyaniteHQ" },
      plugins: [
        {
          name,
          source: { source: "local", path: "./plugins/codex" },
          policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" },
          category: "Productivity",
        },
      ],
    }),
  );
  const prompts = [
    {
      suffix: "",
      title: "Full",
      workflow: "workflows/chat.md",
      tail: "```html\n" + read("templates/storyboard.html").trim() + "\n```",
    },
    {
      suffix: "-lite",
      title: "Lite",
      workflow: "workflows/lite.md",
      tail:
        read("LICENSE")
          .split("\n")
          .find((line) => line.startsWith("Copyright"))
          .trim() +
        ". MIT License: https://github.com/KyaniteHQ/flyer-carousel/blob/main/LICENSE",
      limit: 1500,
    },
  ];
  for (const { suffix, title, workflow, tail, limit } of prompts) {
    const prompt =
      [
        "# Flyer Carousel " +
          title +
          " v" +
          version +
          " <!-- x-release-please-version -->",
        core,
        read(workflow).trim(),
        tail,
      ].join("\n\n") + "\n";
    const tokens = limit && encode(prompt).length;
    if (tokens > limit)
      throw new Error(
        title + " exceeds " + limit + " o200k_base tokens: " + tokens,
      );
    files.set("dist/" + name + suffix + ".md", prompt);
  }
  return files;
}

export function checkDistribution(files) {
  for (const [path, expected] of files)
    if (!readFileSync(path).equals(Buffer.from(expected)))
      throw new Error("Regenerate with npm run build: " + path);
  for (const root of roots) {
    for (const entry of readdirSync(root, {
      recursive: true,
      withFileTypes: true,
    })) {
      const path = entry.parentPath.replaceAll("\\", "/") + "/" + entry.name;
      if (!entry.isDirectory() && !files.has(path))
        throw new Error("Unexpected distribution file: " + path);
    }
  }
}
if (isMain(import.meta.url)) {
  const files = distribution();
  if (!process.argv.includes("--check"))
    for (const [path, text] of files) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    }
  checkDistribution(files);
  for (const [path, text] of files)
    if (path.startsWith("dist/"))
      console.log(path, encode(text).length, "tokens (o200k_base)");
}
