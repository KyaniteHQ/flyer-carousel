import { base64, font } from "./assets.mjs";

// Each deck has four slides, given as slug, label, title, body and picture description.
// The 2×2 artwork sheet and the nth-of-type colours assume that count.
const decks = {
  flight: {
    lang: "en",
    name: "KyaniteLabs",
    footer: "kyanitelabs.com",
    art: "flight.png",
    css: "",
    slides: [
      [
        "conversation",
        "First conversation",
        "What if?",
        "Tell us what you want to change and who it would help.",
        "A cobalt paper plane hovers above its shadow.",
      ],
      [
        "plan",
        "Plan",
        "Map it out.",
        "We check what fits your existing stack and propose a timeline.",
        "A compass rests on the plane’s blueprint.",
      ],
      [
        "build",
        "Build",
        "First folds.",
        "You try working versions as we build, so we can adjust the design together.",
        "A metal clip holds the first folds in place.",
      ],
      [
        "launch",
        "Launch and support",
        "Lift off.",
        "We document the deployment and can help maintain your product after launch.",
        "The blue plane climbs above the clouds.",
      ],
    ],
  },
  tea: {
    lang: "tr",
    name: "İzmir Çayı",
    footer: "Kordon • İzmir",
    art: "tea/izmir.png",
    css: `
 .slide{background:#ffebbc;color:#791417;text-align:center}
 section:nth-of-type(2){background:#ffbe24;color:#661716}
 section:nth-of-type(3){background:#791417;color:#ffebbc}
 section:nth-of-type(4){background:#ffebbc;color:#971f0e}
 header{height:130px;border-bottom:3px solid}
 b:before{display:none}
 b,h1{font-family:serif;font-weight:bold}
 b{font-size:56px}
 h1{font-size:166px;letter-spacing:-.04em}
 div{padding-top:28px}
 p{margin:18px auto 0;max-width:930px}
 footer{border-top:2px solid;left:62px;width:956px;padding:20px 0 0;bottom:34px}
 i,i.on{height:16px;width:16px;transform:rotate(45deg)}
 `,
    slides: [
      [
        "kordon",
        "Ege kıyıları",
        "Bir çay?",
        "Kordon’dayım. Güneş batmadan gelsene.",
        "Kordon’da gün batımı. Masada ince belli bir bardak çay.",
      ],
      [
        "vapur",
        "Ege kıyıları",
        "Yoldayım.",
        "Vapur az önce kalktı, martılar da peşimizde.",
        "Martılar körfezi geçen vapurun peşinde.",
      ],
      [
        "dem",
        "Ege kıyıları",
        "Demli mi?",
        "Beni bilirsin. Şöyle tavşan kanı olsun.",
        "Çaydanlığın ağzından bardağa koyu kırmızı çay akıyor.",
      ],
      [
        "sohbet",
        "Ege kıyıları",
        "Kalsana.",
        "Lafın yarısında kalkılır mı hiç? Birer çay daha söyleyelim.",
        "İki arkadaş denize karşı çay bardaklarını tokuşturuyor.",
      ],
    ],
  },
};

// Alt text reads as sentences, so a title without closing punctuation gains a full stop.
const sentence = (text) => text.replace(/([^.!?])$/, "$1.");

export function carousel(deck) {
  const { lang, name, footer, art, css, slides } = decks[deck];
  // latin-ext supplies the Turkish letters, such as İ, ş and ğ, that the latin subset lacks.
  const fonts = ["latin", "latin-ext"]
    .map(
      (subset) =>
        `@font-face{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,${font("geist", subset)});${subset === "latin-ext" ? "unicode-range:U+0100-024F" : ""}}`,
    )
    .join("");
  const sections = slides
    .map(
      ([slug, label, title, body, alt], i) =>
        `<section class="slide" data-name="${slug}" data-alt="${name}. ${label}. ${sentence(title)} ${body} ${alt} ${footer}">
 <header><b>${name}</b><span>${label}</span></header>
 <figure></figure>
 <div><h1>${title}</h1><p>${body}</p></div>
 <footer><span>${footer}</span><strong>${slides.map((_, j) => `<i class="${i === j ? "on" : ""}"></i>`).join("")}</strong></footer>
 </section>`,
    )
    .join("\n");
  // One 2×2 sheet supplies the four frames. Each crop is slightly oversized (201%) and offset
  // inward (.25% and .55%), so the neighbouring frame stays out of view at the seams.
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${name}</title><style>
 ${fonts}
 *{box-sizing:border-box;margin:0}
 .slide{position:relative;width:1080px;height:1350px;background:#edf1ff;color:#0929ac;font:38px Geist,sans-serif;letter-spacing:-.035em}
 header,footer{display:flex;justify-content:space-between;align-items:center;padding:0 62px}
 header{height:132px}
 b{font-size:46px;letter-spacing:-.032em;font-weight:630}
 b:before{content:"";display:inline-block;background:currentColor;width:33px;height:33px;transform:rotate(45deg);border-radius:5px;margin:0 23px 0 6px}
 figure{width:1080px;height:716px;background-image:url(data:image/png;base64,${base64(art)});background-size:201% auto;background-position:.25% .55%}
 section:nth-of-type(2) figure{background-position:99.75% .55%}
 section:nth-of-type(3) figure{background-position:.25% 99.45%}
 section:nth-of-type(4) figure{background-position:99.75% 99.45%}
 div{padding:40px 62px 0}
 h1{font-size:166px;font-weight:610;letter-spacing:-.05em;line-height:1.04;margin-left:-8px}
 p{font-size:48px;line-height:1.13;margin-top:24px;letter-spacing:-.021em;text-wrap:balance}
 footer{position:absolute;bottom:48px;width:100%;font-size:34px}
 strong{display:flex;gap:12px}
 i{width:36px;height:8px;background:currentColor;opacity:.28}
 i.on{opacity:1;width:76px}
 section:nth-of-type(2){background:#102fc4;color:white}
 section:nth-of-type(3){background:#050d23;color:#f0f4ff}
 section:nth-of-type(4){background:#c7e1ff;color:#091f6b}
 ${css}
 </style><body>${sections}</body></html>`;
}
