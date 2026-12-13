import { font } from "./assets.mjs";

const repeat = (n, draw) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
const styles = `
@font-face{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,${font("geist")})}
@font-face{font-family:Mono;src:url(data:font/woff2;base64,${font("geist-mono")})}
*{box-sizing:border-box;margin:0}
body{font-family:Geist,sans-serif}
.slide{background:#07080c;color:#f8fafc;position:relative;overflow:hidden;width:1600px;height:800px}
.logo,footer,h1,svg{position:absolute}
.logo{left:76px;top:68px;font-size:40px;letter-spacing:-1.8px;font-weight:600;padding-left:54px}
.logo:before{content:"";position:absolute;top:12px;left:5px;width:31px;height:31px;background:linear-gradient(135deg,#5b8cff,#1d4ed8);transform:rotate(45deg);border-radius:5px}
footer{left:76px;bottom:76px;font:30px Mono,monospace;letter-spacing:.03em;color:#a7bdea}
svg{width:1020px;left:648px;top:18px}
h1{left:72px;top:232px;font-size:100px;font-weight:610;letter-spacing:-.064em;line-height:1.01}
`;
// Panel content is drawn in a 400 × 328 box centred on (200, 164). The matrix lays that box
// down as an isometric plane, and a darker face 15 units below gives the panel its thickness.
function panel(y, front, edge, content) {
  const plane = (dy) => `translate(480 ${y + dy}) matrix(1 .52 -1 .52 0 0)`;
  const face = (dy, fill) =>
    `<g transform="${plane(dy)}"><rect x="-200" y="-164" width="400" height="328" rx="22" fill="${fill}" stroke="${edge}" stroke-width="2"/></g>`;
  return `<g>${face(15, "#0e1632")}${face(0, front)}<g transform="${plane(0)}"><g transform="translate(-200 -164)">${content}</g></g></g>`;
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
const board = circuit + chip;
const bars = [22, 41, 31, 40, 68, 90, 45, 58, 32, 64, 80, 105, 120];
const screen = `<g fill="#18243b">${repeat(3, (i) => `<circle cx="${36 + i * 16}" cy="30" r="5"/>`)}<rect x="26" y="66" width="192" height="26" rx="6"/><rect x="26" y="104" width="132" height="12" rx="6" opacity=".5"/></g>
<rect x="26" y="151" width="348" height="146" rx="15" fill="#d7e3fc"/>
${bars
  .map(
    (h, i) =>
      `<rect x="${44 + 25 * i}" y="${282 - h}" width="14" height="${h}" rx="5" fill="${i === bars.length - 1 ? "#1745c0" : "#5e8cfb"}"/>`,
  )
  .join("")}
<rect x="280" y="63" width="92" height="40" rx="20" fill="#2459e8"/>`;
function drawing() {
  const gap = 146;
  const planes =
    panel(345 + gap, "#161a23", "#62708e", board) +
    panel(345, "url(#blue)", "#88acff", board) +
    panel(345 - gap, "#edf3ff", "#82a6ff", screen);
  // The drawing is decorative. Its description is the section's data-alt.
  return `<svg viewBox="0 0 960 700" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs><linearGradient id="blue" x2="1" y2="1"><stop stop-color="#558dff"/><stop offset="1" stop-color="#0c3abd"/></linearGradient>
 <radialGradient id="light"><stop stop-color="#1d4ed8" stop-opacity=".31"/><stop offset="1" stop-color="#07080c" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="480" cy="370" rx="470" ry="320" fill="url(#light)"/>
 <path d="M118 180V510M842 180V510M442 14V683" stroke="#5475b9" stroke-width="2" stroke-dasharray="5 9"/>${planes}</svg>`;
}
export function studio() {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>KyaniteLabs</title><style>${styles}</style><body>
<section class="slide" data-name="studio" data-alt="KyaniteLabs builds web, mobile, device, and AI systems. A screen, processor and circuit board form an exploded view. kyanitelabs.com">${drawing()}<div class="logo">KyaniteLabs</div><h1>We build web,<br>mobile, device,<br>and AI systems.</h1><footer>kyanitelabs.com</footer></section></body></html>`;
}
