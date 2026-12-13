import { studio } from "../examples/studio.mjs";
import { mkdirSync, mkdtempSync, writeFileSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
mkdirSync(".work", { recursive: true });
const dir = mkdtempSync(".work/studio-");
for (const flyer of [false, true]) {
  const path = dir + "/" + (flyer ? "flyer" : "slides");
  writeFileSync(path + ".html", studio(flyer));
  execFileSync(
    process.execPath,
    ["skill/scripts/render.mjs", path + ".html", path],
    { stdio: "inherit" },
  );
  for (const file of flyer
    ? ["01-studio.png"]
    : [
        "01-conversation.png",
        "02-plan.png",
        "03-build.png",
        "04-launch.png",
        "carousel.pdf",
        "alt-text.txt",
        "contact-sheet.png",
      ])
    copyFileSync(path + "/" + file, "examples/" + file);
}
console.log("Editable HTML and render evidence in " + dir);
