import { carousel } from "../examples/carousels.mjs";
import { studio } from "../examples/studio.mjs";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
mkdirSync(".work", { recursive: true });
const dir = mkdtempSync(".work/studio-");
for (const [name, wide] of [
  ["slides", false],
  ["tea", false],
  ["flyer", true],
]) {
  const path = dir + "/" + name;
  writeFileSync(path + ".html", wide ? studio() : carousel(name === "tea"));
  execFileSync(
    process.execPath,
    ["skill/scripts/render.mjs", path + ".html", path],
    { stdio: "inherit" },
  );
  const { slides, files } = JSON.parse(readFileSync(path + "/manifest.json"));
  // Only copy the flyer PNG so its PDF never replaces the carousel.
  for (const file of wide ? slides.map((s) => s.file) : Object.keys(files))
    copyFileSync(
      path + "/" + file,
      (name === "tea" ? "examples/tea/" : "examples/") + file,
    );
}
console.log("Editable HTML and render evidence in " + dir);
