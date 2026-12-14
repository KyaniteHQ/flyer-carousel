import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { unzipSync } from "fflate";
import { PNG } from "pngjs";
import { encode } from "gpt-tokenizer/encoding/o200k_base";
import { distribution, checkDistribution } from "../scripts/build.mjs";
import { releaseFiles } from "../scripts/release.mjs";

const files = distribution();
const core = readFileSync("workflows/core.md", "utf8").trim();
const { version, dependencies } = JSON.parse(readFileSync("package.json"));
test("tracked distributions reflect the complete current allowlist", () => {
  checkDistribution(files);
  const changed = new Map(files);
  changed.set(
    "dist/flyer-carousel.md",
    files.get("dist/flyer-carousel.md").replace(core, "removed"),
  );
  assert.throws(() => checkDistribution(changed), /dist\/flyer-carousel.md/);
});
test("both prompts carry the shared workflow, version and license", () => {
  const full = files.get("dist/flyer-carousel.md");
  const lite = files.get("dist/flyer-carousel-lite.md");
  const license = readFileSync("LICENSE", "utf8").trim();
  for (const prompt of [full, lite])
    for (const part of [core, version]) assert.ok(prompt.includes(part));
  // Full carries the notice inside its template. Lite keeps a one-line notice to stay short.
  assert.ok(full.includes(license));
  assert.equal(
    lite.trimEnd().split("\n").at(-1),
    "Copyright (c) 2026 KyaniteHQ. MIT License: https://github.com/KyaniteHQ/flyer-carousel/blob/main/LICENSE",
  );
  assert.ok(!lite.includes("Permission is hereby granted"));
  assert.ok(encode(lite).length <= 1500);
  assert.ok(
    full.includes(readFileSync("templates/storyboard.html", "utf8").trim()),
  );
});
test("each package resolves references and exposes the complete workflow", () => {
  for (const [prefix, invoke] of [
    ["", "flyer-carousel"],
    ["plugins/claude/", "/flyer-carousel:flyer-carousel"],
    ["plugins/codex/", "$flyer-carousel"],
  ]) {
    const base = prefix + "skills/flyer-carousel/";
    const body = files.get(base + "SKILL.md");
    assert.equal(files.get(base + "reference/creative.md").trim(), core);
    for (const key of files.keys())
      if (key.startsWith(base + "reference/"))
        assert.ok(body.includes("](" + key.slice(base.length) + ")"), key);
    assert.doesNotMatch(body, /\{\{\w+\}\}/);
    assert.equal(body.includes("argument-hint:"), prefix === "plugins/claude/");
    for (const dependency of Object.keys(dependencies))
      assert.ok(body.includes("`" + dependency + "`"), dependency);
    for (const verb of [
      "create",
      "review",
      "brand",
      "adapt",
      "export",
      "doctor",
    ])
      assert.ok(body.includes(invoke + " " + verb));
    for (const [, link] of body.matchAll(/\]\((reference\/[^)]+)\)/g))
      assert.ok(files.has(base + link), link);
    const lock = JSON.parse(files.get(base + "package-lock.json"));
    assert.equal(lock.version, version);
    assert.ok(
      !Object.values(lock.packages).some((p) => p.dev || p.devDependencies),
    );
  }
  const claude = JSON.parse(files.get(".claude-plugin/marketplace.json"))
    .plugins[0];
  const codex = JSON.parse(files.get(".agents/plugins/marketplace.json"))
    .plugins[0];
  assert.equal(claude.source, "./plugins/claude");
  assert.equal(codex.source.path, "./plugins/codex");
  for (const path of [
    "plugins/claude/.claude-plugin/plugin.json",
    "plugins/codex/plugin.json",
  ])
    assert.equal(JSON.parse(files.get(path)).version, version);
});
test("release archives contain only the generated package with intact checksums", () => {
  const release = releaseFiles(files);
  assert.equal(release.size, 7);
  for (const line of release.get("SHA256SUMS").toString().trim().split("\n")) {
    const [hash, name] = line.split("  ");
    assert.equal(
      createHash("sha256").update(release.get(name)).digest("hex"),
      hash,
    );
  }
  for (const host of ["skill", "claude", "codex"]) {
    const contents = unzipSync(release.get("flyer-carousel-" + host + ".zip"));
    const prefix = host === "skill" ? "skills/" : "plugins/" + host + "/";
    const expected = Array.from(files.keys())
      .filter((p) => p.startsWith(prefix))
      .map((p) => p.slice(prefix.length));
    assert.deepEqual(Object.keys(contents).sort(), expected.sort());
    for (const name of expected)
      assert.ok(
        Buffer.from(files.get(prefix + name)).equals(contents[name]),
        name,
      );
  }
});

test("the Claude plugin carries an icon the plugin directory accepts", () => {
  const icon = files.get("plugins/claude/.claude-plugin/icon.png");
  const { width, height } = PNG.sync.read(icon);
  // The directory takes a square PNG of 512 to 2048 px a side, under 2 MB.
  assert.equal(width, height);
  assert.ok(width >= 512 && width <= 2048);
  assert.ok(icon.length < 2 * 1024 * 1024);
});

// Metadata, such as the C2PA manifest a generated image carries in a caBX chunk, stays out of the repository.
test("tracked PNGs hold pixel data only", () => {
  const tracked = execFileSync("git", ["ls-files", "-z", "*.png"], {
    encoding: "utf8",
  })
    .split("\0")
    .filter(Boolean);
  assert.ok(tracked.length);
  for (const path of tracked) {
    const png = readFileSync(path);
    const extra = [];
    for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at)) {
      const type = png.toString("latin1", at + 4, at + 8);
      if (!["IHDR", "PLTE", "tRNS", "IDAT", "IEND"].includes(type))
        extra.push(type);
    }
    assert.deepEqual(extra, [], path);
  }
});
test("packaged Markdown links resolve inside each package", () => {
  for (const [path, text] of files) {
    if (!path.endsWith(".md") || path.startsWith("dist/")) continue;
    for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(https?:|#)/.test(href)) continue;
      const target = new URL(
        href,
        "https://package.invalid/" + path,
      ).pathname.slice(1);
      assert.ok(files.has(target), path + " -> " + target);
    }
  }
});

test("release metadata covers every versioned distribution", () => {
  const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
  assert.equal(readJson(".release-please-manifest.json")["."], version);
  const root = readJson("release-please-config.json").packages["."];
  const extras = root["extra-files"];
  for (const [path, content] of files) {
    if (path.startsWith("dist/")) {
      assert.ok(extras.includes(path), path);
      assert.ok(
        content.split("\n")[0].includes("x-release-please-version"),
        path,
      );
    } else if (path.endsWith(".json") && JSON.parse(content).version) {
      assert.ok(extras.includes(path), path);
      if (path.endsWith("package-lock.json")) {
        assert.equal(JSON.parse(content).packages[""].version, version);
        assert.ok(
          extras.some(
            (entry) =>
              entry.path === path &&
              entry.jsonpath === "$.packages[''].version",
          ),
          path,
        );
      }
    }
  }
});
