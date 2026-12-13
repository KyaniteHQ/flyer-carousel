import {
  realpathSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
} from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { encode } from "gpt-tokenizer/encoding/o200k_base";

const read = (path) => readFileSync(path, "utf8");
const json = (value) => JSON.stringify(value, null, 2) + "\n";
const roots = [
  "skills",
  "plugins",
  "dist",
  ".agents/plugins",
  ".claude-plugin",
];
const references = [
  "assets",
  "brand-profile",
  "direction",
  "gemini",
  "openai",
  "placements",
  "production",
  "review",
];
const runtime = ["render", "inspect", "deliver"];
const extras = [
  "LICENSE",
  "ATTRIBUTION.md",
  "templates/storyboard.html",
  "docs/rendering.md",
  "docs/storyboard.md",
];

export function distribution() {
  const files = new Map();
  const pkg = JSON.parse(read("package.json"));
  const { name, version } = pkg;
  delete pkg.devDependencies;
  delete pkg.scripts;
  const lock = JSON.parse(read("package-lock.json"));
  delete lock.packages[""].devDependencies;
  for (const [path, item] of Object.entries(lock.packages))
    if (item.dev) delete lock.packages[path];
  const core = read("workflows/core.md").trim();
  if (!core) throw new Error("Empty creative workflow");
  const source = read("skill/SKILL.src.md");
  const targets = [
    ["skills/", name],
    ["plugins/claude/skills/", "/" + name + ":" + name],
    ["plugins/codex/skills/", "$" + name],
  ];
  for (const [prefix, invoke] of targets) {
    const base = prefix + name + "/";
    files.set(
      base + "SKILL.md",
      source
        .replaceAll("{{invoke}}", () => invoke)
        .replaceAll("](../workflows/core.md)", "](reference/creative.md)")
        .replaceAll("](../docs/", "](docs/")
        .replaceAll("](../templates/", "](templates/"),
    );
    files.set(base + "reference/creative.md", core + "\n");
    files.set(
      base + "SOURCES.md",
      read("skill/SOURCES.md").replace(
        "](../ATTRIBUTION.md)",
        "](ATTRIBUTION.md)",
      ),
    );
    if (!prefix.includes("claude"))
      files.set(base + "agents/openai.yaml", read("skill/agents/openai.yaml"));
    files.set(base + "package.json", json(pkg));
    files.set(base + "package-lock.json", json(lock));
    for (const path of extras) files.set(base + path, read(path));
    for (const ref of references)
      files.set(
        base + "reference/" + ref + ".md",
        read("skill/reference/" + ref + ".md")
          .replaceAll("](../../docs/", "](../docs/")
          .replaceAll("](../../templates/", "](../templates/"),
      );
    for (const script of runtime)
      files.set(
        base + "scripts/" + script + ".mjs",
        read("skill/scripts/" + script + ".mjs"),
      );
  }
  const description = "Design, review and export flyers and social carousels.";
  const owner = { name: "KyaniteHQ" };
  const manifest = { name, version, description };
  files.set(
    "plugins/claude/.claude-plugin/plugin.json",
    json({ ...manifest, author: owner, license: pkg.license }),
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
  for (const lite of [false, true]) {
    const sections = [
      "# Flyer Carousel " +
        (lite ? "Lite" : "Full") +
        " v" +
        version +
        " <!-- x-release-please-version -->",
      core,
      read(lite ? "workflows/lite.md" : "workflows/chat.md").trim(),
    ];
    if (!lite)
      sections.push(
        "```html\n" + read("templates/storyboard.html").trim() + "\n```",
      );
    if (lite) sections.push(read("LICENSE").trim());
    const prompt = sections.join("\n\n") + "\n";
    const tokens = encode(prompt).length;
    if (lite && tokens > 1500)
      throw new Error("Lite exceeds 1500 o200k_base tokens: " + tokens);
    files.set("dist/" + name + (lite ? "-lite" : "") + ".md", prompt);
  }
  return files;
}

export function checkDistribution(files) {
  for (const [path, expected] of files)
    if (read(path) !== expected)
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
if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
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
