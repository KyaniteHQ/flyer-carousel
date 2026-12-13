// Rebuilds docs/showcase/cover.png. Paths are relative to the repository root. Setup is in docs/showcase/README.md.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { font } from "../../examples/assets.mjs";
const image = (file) =>
  `data:image/${file.endsWith(".svg") ? "svg+xml" : "png"};base64,${readFileSync(file).toString("base64")}`;
const template = readFileSync("templates/storyboard.html", "utf8");
// The Dawn study is the storyboard template's sample artwork, found by its label.
const dawn = template.match(/<svg [^>]*aria-label="Dawn\.[\s\S]*?<\/svg>/)[0];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 680 },
    offline: true,
  });
  await page.setContent(`<!doctype html><style>
 @font-face{font-family:Geist;src:url(data:font/woff2;base64,${font("geist")})}
 *{box-sizing:border-box}
 body{margin:0;font-family:Geist,sans-serif}
 main{position:relative;overflow:hidden;width:1600px;height:680px;background:radial-gradient(ellipse at 19% 24%,#fff 0%,#f4f7ff 27%,#dae5ff 74%,#becfff 100%);color:#10182d}
 main:before{content:"";position:absolute;inset:0;background-image:radial-gradient(#7292c991 1.6px,transparent 1.8px);background-size:28px 28px;mask-image:linear-gradient(100deg,transparent 22%,black)}
 h1{position:absolute;left:85px;top:214px;font-size:161px;letter-spacing:-.061em;font-weight:670;line-height:.92;margin:0}
 span{color:#2054e8}
 header{position:absolute;left:96px;top:107px;display:flex;align-items:center;gap:17px;font-size:38px;font-weight:600;letter-spacing:-1.9px}
 i{width:31px;height:31px;background:linear-gradient(135deg,#659cff,#193fd8);transform:rotate(45deg);border-radius:5px}
 figure{position:absolute;display:flex;width:384px;height:480px;overflow:hidden;margin:0;border-radius:10px;box-shadow:0 37px 75px -17px #16295c70,0 9px 18px -6px #1c316546,0 0 0 1px #34466b15}
 svg,img{display:block;width:100%;height:100%}
 .back{left:801px;top:112px;transform:rotate(-14deg)}
 .side{left:1119px;top:111px;transform:rotate(14deg)}
 .front{left:962px;top:76px;transform:rotate(-2deg)}
 </style><main><header><i></i>KyaniteHQ</header><h1>Flyer<br><span>Carousel</span></h1>
 <figure class="back"><img src="${image("examples/03-build.png")}"></figure>
 <figure class="side">${dawn}</figure>
 <figure class="front"><img src="${image("docs/showcase/tea.svg")}"></figure></main>`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
  });
  await page.screenshot({ path: "docs/showcase/cover.png" });
} finally {
  await browser.close();
}
