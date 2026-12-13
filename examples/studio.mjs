import { readFileSync } from "node:fs";

const repeat = (n, draw) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
const font = (name) =>
  readFileSync(
    new URL(
      "../node_modules/@fontsource-variable/" +
        name +
        "/files/" +
        name +
        "-latin-wght-normal.woff2",
      import.meta.url,
    ),
  ).toString("base64");
const styles = `
@font-face{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,${font("geist")})}
@font-face{font-family:Mono;src:url(data:font/woff2;base64,${font("geist-mono")})}
*{box-sizing:border-box;margin:0}
body{font-family:Geist,sans-serif}
.slide{background:#07080c;color:#f8fafc;position:relative;overflow:hidden;width:1080px;height:1350px}
.logo,footer,.index,h1,p,svg{position:absolute}
.logo{left:76px;top:68px;font-size:40px;letter-spacing:-1.8px;font-weight:600;padding-left:54px}
.logo:before{content:"";position:absolute;top:12px;left:5px;width:31px;height:31px;background:linear-gradient(135deg,#5b8cff,#1d4ed8);transform:rotate(45deg);border-radius:5px}
.index,footer{font:28px Mono,monospace;letter-spacing:.03em;color:#a7bdea}
.index{top:81px;right:76px}
footer{bottom:64px;left:76px}
h1{left:72px;bottom:350px;letter-spacing:-.064em;font-size:118px;line-height:1;font-weight:610}
p{left:78px;top:1042px;max-width:915px;font-size:45px;line-height:1.18;letter-spacing:-.025em;color:#d1d6e0}
svg{width:890px;top:125px;left:95px}
.wide{width:1600px;height:800px}
.wide svg{width:1020px;left:648px;top:18px}
.wide h1{font-size:100px;top:232px;bottom:auto;line-height:1.01}
.wide footer{font-size:30px;bottom:76px}
`;
const stages = [
  [
    "conversation",
    "First conversation",
    "We ask about your goals and the problems you want to solve.",
    "Two offset speech bubbles introduce a project.",
  ],
  [
    "plan",
    "Plan",
    "We map the work to your existing stack and propose a timeline.",
    "An isometric blueprint maps the system.",
  ],
  [
    "build",
    "Build",
    "We test each stage and share working versions for you to review.",
    "A screen and a processor lift above a circuit board.",
  ],
  [
    "launch",
    "Launch and support",
    "We document deployments and offer ongoing maintenance.",
    "The screen, logic and hardware come together.",
  ],
];
function panel(id, y, front, edge, content, depth = 15) {
  const face = (dy, fill) =>
    `<g transform="translate(480 ${y + dy}) matrix(1 .52 -1 .52 0 0)"><rect x="-200" y="-164" width="400" height="328" rx="22" fill="${fill}" stroke="${edge}" stroke-width="2"/></g>`;
  return `<g>${face(depth, "#0e1632")}${face(0, front)}<g transform="translate(480 ${y}) matrix(1 .52 -1 .52 0 0)"><g transform="translate(-200 -164)">${content}</g></g></g>`;
}
const circuit = repeat(
  4,
  (i) =>
    `<g transform="rotate(${90 * i} 200 164)">${repeat(8, (j) => {
      const x = 143 + j * 16,
        dx = (j - 3.5) * 12;
      return `<path d="M${x} 110v-22l${dx} -27v-21" stroke="${j % 3 ? "#596679" : "#6b9eff"}" stroke-width="2" fill="none"/><circle cx="${x + dx}" cy="40" r="4" fill="#acc8ff"/>`;
    })}</g>`,
);
const chip = `<rect x="124" y="88" width="152" height="152" rx="12" fill="#0b0c10" stroke="#747f95" stroke-width="3"/><rect x="137" y="101" width="126" height="126" rx="7" fill="#202632"/><path d="M170 164l30-30 30 30-30 30z" fill="#6796ff"/>`;
const screen = `<g fill="#18243b">${repeat(3, (i) => `<circle cx="${36 + i * 16}" cy="30" r="5"/>`)}<rect x="26" y="66" width="192" height="26" rx="6"/><rect x="26" y="104" width="132" height="12" rx="6" opacity=".5"/></g>
<rect x="26" y="151" width="348" height="146" rx="15" fill="#d7e3fc"/>
${repeat(13, (i) => {
  let h = [22, 41, 31, 40, 68, 90, 45, 58, 32, 64, 80, 105, 120][i];
  return `<rect x="${44 + 25 * i}" y="${282 - h}" width="14" height="${h}" rx="5" fill="${i === 12 ? "#1745c0" : "#5e8cfb"}"/>`;
})}
<rect x="280" y="63" width="92" height="40" rx="20" fill="#2459e8"/>`;
function drawing(stage) {
  const gap = stage === 3 ? 45 : 146;
  const grid = repeat(
    17,
    (i) =>
      `<path d="M${-160 + i * 80} 0l1280 666M${-160 + i * 80} 0l-1280 666" stroke="#182235" fill="none"/>`,
  );
  const bubbles = repeat(
    2,
    (i) =>
      `<g transform="translate(${i ? 280 : 138} ${i ? 325 : 111})"><path d="M42 0H454Q496 0 496 42V164Q496 206 454 206H${i ? "412l40 56-124-56" : "144L44 262 73 206"}H42Q0 206 0 164V42Q0 0 42 0" fill="${i ? "url(#blue)" : "#e2ecff"}"/>${repeat(3, (j) => `<circle cx="${158 + j * 90}" cy="102" r="23" fill="${i ? "#edf3ff" : "#3260dd"}"/>`)}</g>`,
  );
  const planes =
    panel("base", 345 + gap, "#161a23", "#62708e", circuit + chip) +
    panel("logic", 345, "url(#blue)", "#88acff", circuit + chip) +
    panel("screen", 345 - gap, "#edf3ff", "#82a6ff", screen);
  return `<svg viewBox="0 0 960 700" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs><linearGradient id="blue" x2="1" y2="1"><stop stop-color="#558dff"/><stop offset="1" stop-color="#0c3abd"/></linearGradient>
 <radialGradient id="light"><stop stop-color="#1d4ed8" stop-opacity=".31"/><stop offset="1" stop-color="#07080c" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="480" cy="370" rx="470" ry="320" fill="url(#light)"/>
 ${stage === 0 ? bubbles : stage === 1 ? grid + panel("plan", 350, "#0b2466", "#9dbeff", circuit + chip) : `<path d="M118 180V510M842 180V510M442 14V683" stroke="#5475b9" stroke-width="2" stroke-dasharray="5 9"/>` + planes}</svg>`
    .replaceAll('id="', 'id="s' + stage + "-")
    .replaceAll("url(#", "url(#s" + stage + "-");
}
export function studio(wide = false) {
  const slide = (name, alt, i, copy) =>
    `<section class="slide${wide ? " wide" : ""}" data-name="${name}" data-alt="${alt}">${drawing(i)}<div class="logo">KyaniteLabs</div>${copy}<footer>kyanitelabs.com</footer></section>`;
  const body = wide
    ? slide(
        "studio",
        "KyaniteLabs builds web, mobile, device, and AI systems. A screen, processor and circuit board form an exploded view. kyanitelabs.com",
        2,
        "<h1>We build web,<br>mobile, device,<br>and AI systems.</h1>",
      )
    : stages
        .map(([name, title, body, alt], i) =>
          slide(
            name,
            `KyaniteLabs. ${title}. ${body} ${alt} kyanitelabs.com`,
            i,
            `<div class="index">0${i + 1} / 04</div><h1 style="font-size:${i === 3 ? 94 : 108}px">${title}</h1><p>${body}</p>`,
          ),
        )
        .join("\n");
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>KyaniteLabs</title><style>${styles}</style><body>${body}</body></html>`;
}
