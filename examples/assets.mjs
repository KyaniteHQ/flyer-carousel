import { readFileSync } from "node:fs";

export const base64 = (path) =>
  readFileSync(new URL(path, import.meta.url)).toString("base64");

export const font = (name, subset = "latin") =>
  base64(
    `../node_modules/@fontsource-variable/${name}/files/${name}-${subset}-wght-normal.woff2`,
  );
