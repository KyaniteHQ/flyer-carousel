import { createHash } from "node:crypto";

export const sha256 = (bytes) =>
  createHash("sha256").update(bytes).digest("hex");

// The zero-padded position keeps slides in reading order in a file listing.
export const slideFile = (index, count, name) =>
  String(index + 1).padStart(Math.max(2, String(count).length), "0") +
  "-" +
  name +
  ".png";
