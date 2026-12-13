import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

// A case that names no plugin runs without the skill, so a near miss would pass without testing anything.
test("each trigger case loads the Claude plugin and grades the Skill call", () => {
  const cases = readdirSync("evals", { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "results")
    .map((entry) => entry.name);
  assert.ok(cases.some((name) => name.startsWith("should-")));
  assert.ok(cases.some((name) => name.startsWith("near-")));
  for (const name of cases) {
    const dir = "evals/" + name + "/";
    assert.match(
      readFileSync(dir + "prompt.md", "utf8"),
      /^plugins: \["\.\.\/\.\.\/plugins\/claude"\]$/m,
      name,
    );
    const graders = readdirSync(dir + "graders");
    assert.equal(graders.length, 1, name);
    const grader = readFileSync(dir + "graders/" + graders[0], "utf8");
    assert.match(grader, /^tool: Skill$/m, name);
    assert.equal(/^max: 0$/m.test(grader), name.startsWith("near-"), name);
  }
});
