// Playwright serializes these functions into the page, so each must stay
// self-contained: no imports or module-level references. Page scripts stay
// disabled in the capture context.
export async function inspectDocument() {
  const all = [...document.querySelectorAll("*")];
  if (
    document.querySelector(
      "script, iframe, object, embed, link, base, meta[http-equiv], video, audio, canvas, animate, animateTransform, animateMotion, discard, mpath, set, img[loading=lazy]",
    ) ||
    all.some((el) => el.getAttributeNames().some((key) => key.startsWith("on")))
  )
    throw Error(
      "Use static HTML without scripts, handlers, external styles or active content",
    );
  const slides = [...document.querySelectorAll(".slide")];
  if (!slides.length || document.querySelector(".slide .slide"))
    throw Error("Expected separate .slide elements");
  const names = new Set();
  const metadata = slides.map((el) => {
    const name = el.dataset.name;
    const alt = el.dataset.alt?.trim();
    if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || names.has(name))
      throw Error("Each slide needs a unique lowercase data-name slug");
    if (!alt || /[\r\n\t]/.test(alt))
      throw Error(name + " needs one line of descriptive data-alt");
    names.add(name);
    return { name, alt };
  });
  // SVG instances paint outside the light DOM. Follow local references,
  // including nested uses and inherited patterns, without counting unused defs.
  const visited = new Set();
  function fragment(id) {
    try {
      return document.getElementById(decodeURIComponent(id));
    } catch {
      return document.getElementById(id);
    }
  }
  function checkReference(href) {
    if (!href) return;
    const url = new URL(href, document.baseURI);
    if (!url.hash || url.href.split("#")[0] !== location.href)
      throw Error("Use a local SVG reference");
    const target = fragment(url.hash.slice(1));
    if (!target || visited.has(target)) return;
    visited.add(target);
    inspectPaint(target, true, true);
  }
  function inspectPaint(el, instance, root = false) {
    if (!root && el.matches("defs,mask,clipPath,symbol,pattern,marker,filter"))
      return;
    const style = getComputedStyle(el);
    // An instance inherits styles from its use site, not the source tree.
    if (!instance && style.display === "none") return;
    if (
      instance &&
      el.matches("g") &&
      el.style.display === "none" &&
      style.display === "none"
    )
      return;
    for (const effect of [style.maskImage, style.clipPath]) {
      for (const [, href] of effect.matchAll(/url\("([^"]+)"\)/g)) {
        if (!href.startsWith("data:")) checkReference(href);
      }
    }
    if (
      instance &&
      el.matches("text,tspan,textPath,foreignObject") &&
      el.textContent.trim()
    )
      throw Error(
        "Inline the SVG text on the slide so its font, visibility and copy can be checked.",
      );
    if (
      el instanceof SVGElement &&
      (el.matches("use,pattern") ||
        (el.matches("feImage") && el.href.baseVal.startsWith("#")))
    )
      checkReference(el.href.baseVal);
    const paints = [style.filter];
    if (el instanceof SVGElement)
      paints.push(
        style.fill,
        style.stroke,
        style.markerStart,
        style.markerMid,
        style.markerEnd,
      );
    for (const paint of paints) {
      for (const [, href] of paint.matchAll(/url\("([^"]+)"\)/g))
        checkReference(href);
    }
    for (const child of el.children) inspectPaint(child, instance);
  }
  for (const slide of slides) inspectPaint(slide, false, true);
  const images = new Set(
    [...document.images].map((img) => img.currentSrc || img.src),
  );
  for (const image of document.querySelectorAll("svg image"))
    images.add(image.href.baseVal);
  for (const el of all) {
    for (const pseudo of [null, "::before", "::after"]) {
      const style = getComputedStyle(el, pseudo);
      if (pseudo && style.content === "none") continue;
      for (const field of [
        style.backgroundImage,
        style.maskImage.replace(/url\("#([^"]+)"\)/g, (url, id) =>
          fragment(id) instanceof SVGMaskElement ? "none" : url,
        ),
        style.borderImageSource,
        style.listStyleImage,
        style.content,
      ]) {
        for (const [, url] of field.matchAll(/url\("([^"]*)"\)/g))
          images.add(url);
      }
    }
  }
  for (const src of images) {
    if (!/^data:image\//i.test(src))
      throw Error("Offline images require embedded data:image URLs");
    const image = new Image();
    image.src = src;
    try {
      await image.decode();
    } catch {
      throw Error("Cannot decode embedded image");
    }
  }
  try {
    await Promise.all([...document.fonts].map((face) => face.load()));
  } catch {
    throw Error("Cannot load a declared font");
  }
  await document.fonts.ready;
  const available = new Set(
    [...document.fonts].map((face) =>
      face.family.replaceAll('"', "").toLowerCase(),
    ),
  );
  for (const el of all) {
    if (
      !el.closest(".slide") ||
      el.closest("style, title, desc, defs, mask, clipPath, symbol, pattern") ||
      ![...el.childNodes].some(
        (node) => node.nodeType === 3 && node.data.trim(),
      )
    )
      continue;
    const family = getComputedStyle(el)
      .fontFamily.match(/^(?:"[^"]*"|[^,]+)/)[0]
      .trim()
      .replaceAll('"', "");
    if (
      /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-serif|ui-sans-serif|ui-monospace|ui-rounded|math|emoji|fangsong)$/i.test(
        family,
      ) ||
      available.has(family.toLowerCase())
    )
      continue;
    try {
      await new FontFace(
        "Probe",
        "local(" + JSON.stringify(family) + ")",
      ).load();
    } catch {
      // local() looks up a face name. A family can still resolve without one.
      const probe = document.createElement("canvas").getContext("2d");
      const widths = (prefix) =>
        ["serif", "sans-serif", "monospace"].map((generic) => {
          probe.font = "48px " + prefix + generic;
          return probe.measureText("MWim 1080").width;
        });
      const fallback = widths("");
      if (
        new Set(fallback).size > 1 &&
        new Set(widths(JSON.stringify(family) + ", ")).size === 1
      ) {
        available.add(family.toLowerCase());
        continue;
      }
      throw Error(
        "Missing first-choice font " +
          family +
          ". Embed a font or use an available family.",
      );
    }
    available.add(family.toLowerCase());
  }
  return metadata;
}

export function inspectSlide(slide) {
  const box = slide.getBoundingClientRect();
  const { width, height } = box;
  if (width > innerWidth || height > innerHeight)
    throw Error(
      "Slide exceeds the inspection viewport after resizing. Use fixed dimensions.",
    );
  const fail = (reason) => {
    throw Error(slide.dataset.name + " " + reason);
  };
  if (
    ![width, height].every((v) => Number.isInteger(v) && v > 0) ||
    width !== (slide.offsetWidth ?? slide.clientWidth) ||
    height !== (slide.offsetHeight ?? slide.clientHeight) ||
    getComputedStyle(slide).transform !== "none"
  )
    fail("requires integer dimensions and no scaling or transform");
  if (!Number.isInteger(box.left) || !Number.isInteger(box.top))
    fail("requires whole-pixel alignment");
  if (
    !slide.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  )
    fail("is hidden");
  let svgText = "",
    previousLine,
    previousBlock,
    previousBaseline,
    previousPreserved = false;
  const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const text = walker.currentNode;
    const el = text.parentElement;
    if (
      (!text.data.trim() &&
        !(slide instanceof SVGSVGElement && el.closest("text"))) ||
      el.closest("style, title, desc, defs, mask, clipPath, symbol, pattern")
    )
      continue;
    range.selectNodeContents(text);
    const lines = [...range.getClientRects()].filter(
      (r) => r.width && r.height,
    );
    if (!lines.length && !text.data.trim()) continue;
    if (
      !lines.length ||
      !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
      fail("contains hidden text");
    if (slide instanceof SVGSVGElement) {
      const first = lines[0];
      const block = el.closest("text");
      const preserve = ["preserve", "break-spaces"].includes(
        getComputedStyle(el).whiteSpaceCollapse,
      );
      const baseline =
        block && block === previousBlock && text.previousSibling
          ? previousBaseline
          : block &&
              el instanceof SVGTextContentElement &&
              el.getNumberOfChars()
            ? el.getStartPositionOfChar(0).y
            : null;
      if (
        previousLine &&
        (block !== previousBlock ||
          baseline !== previousBaseline ||
          first.top >= previousLine.bottom ||
          first.bottom <= previousLine.top)
      )
        svgText = (previousPreserved ? svgText : svgText.trimEnd()) + "\n";
      let value = preserve ? text.data : text.data.replace(/[ \t\r\n]+/g, " ");
      if (!preserve && (!svgText || /[ \n]$/.test(svgText)))
        value = value.trimStart();
      svgText += value;
      previousPreserved = preserve;
      previousBlock = block;
      previousBaseline = baseline;
      previousLine = lines.at(-1);
    }
    for (const r of lines) {
      for (let parent = el; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (
          style.maskImage !== "none" ||
          style.clipPath !== "none" ||
          (style.maskBorderSource && style.maskBorderSource !== "none")
        )
          fail(
            "has text under a mask or clip path. Move the text outside the effect.",
          );
        const rect = parent.getBoundingClientRect();
        if (
          ((parent === slide || style.overflowX !== "visible") &&
            (r.left < rect.left - 1 || r.right > rect.right + 1)) ||
          ((parent === slide || style.overflowY !== "visible") &&
            (r.top < rect.top - 1 || r.bottom > rect.bottom + 1))
        )
          fail("has clipped or overflowing text");
        if (parent === slide) break;
      }
      const x = r.left + r.width / 2,
        y = r.top + r.height / 2;
      if (x < 0 || x >= innerWidth || y < 0 || y >= innerHeight)
        fail("has text outside the inspection viewport");
      const hit = document.elementFromPoint(x, y);
      if (hit && hit !== el && !hit.contains(el))
        fail("has potentially obscured text");
    }
  }
  return {
    width,
    height,
    text:
      slide.innerText?.trim() ??
      (previousPreserved ? svgText : svgText.trimEnd()),
  };
}
