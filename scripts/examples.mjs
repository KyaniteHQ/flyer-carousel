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

// Run from the repository root. Each render goes to a new folder under .work/ and replaces the tracked examples.
mkdirSync(".work", { recursive: true });
const dir = mkdtempSync(".work/studio-");
const everything = ({ files }) => Object.keys(files);
// The flyer render also writes carousel.pdf, contact-sheet.png and alt-text.txt.
// Copying only its slide PNG leaves the four-slide carousel's files in place.
const slidesOnly = ({ slides }) => slides.map((slide) => slide.file);
for (const [name, html, target, pick] of [
  ["slides", carousel("flight"), "examples/", everything],
  ["tea", carousel("tea"), "examples/tea/", everything],
  ["flyer", studio(), "examples/", slidesOnly],
]) {
  const path = dir + "/" + name;
  writeFileSync(path + ".html", html);
  execFileSync(
    process.execPath,
    ["skill/scripts/render.mjs", path + ".html", path],
    { stdio: "inherit" },
  );
  for (const file of pick(JSON.parse(readFileSync(path + "/manifest.json"))))
    copyFileSync(path + "/" + file, target + file);
}
console.log("Editable HTML and render evidence in " + dir);
