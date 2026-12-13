import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";

function emptyStarter(asset) {
  return (
    asset.state === "starter" &&
    asset.size === 0 &&
    !asset.digest &&
    Number.isSafeInteger(asset.id)
  );
}

export function syncAssets(expected, remote) {
  const missing = [];
  const starters = [];
  const current = new Map(remote.list().map((asset) => [asset.name, asset]));
  for (const [name, digest] of expected) {
    const asset = current.get(name);
    if (!asset) missing.push(name);
    else if (emptyStarter(asset)) {
      starters.push(asset);
      missing.push(name);
    } else if (asset.state !== "uploaded" || asset.digest !== digest) {
      throw Error("Inspect the conflicting release asset: " + name);
    }
  }
  for (const { id, name } of starters) {
    // An interrupted upload might have finished since the list request.
    const fresh = remote.get(id);
    if (fresh.id !== id || fresh.name !== name || !emptyStarter(fresh))
      throw Error("Asset changed during repair: " + name);
    remote.remove(id);
  }
  if (missing.length) remote.upload(missing);
  const final = new Map(remote.list().map((asset) => [asset.name, asset]));
  for (const [name, digest] of expected) {
    const asset = final.get(name);
    if (asset?.state !== "uploaded" || asset.digest !== digest)
      throw Error("Could not verify upload: " + name);
  }
  console.log(
    "Verified",
    expected.size,
    "release assets. Uploaded",
    missing.length,
  );
}

// The release workflow runs a copy of this file with release/ as the working directory, on Node 24.
// import.meta.main needs Node 22.18 or 24.2.
if (import.meta.main) {
  const { TAG: tag, GITHUB_REPOSITORY: repo } = process.env;
  const gh = (...args) =>
    execFileSync("gh", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "inherit"],
    });
  const id = JSON.parse(
    gh("release", "view", tag, "--repo", repo, "--json", "databaseId"),
  ).databaseId;
  const api = "repos/" + repo + "/releases";
  const expected = new Map(
    readdirSync(".").map((name) => [
      name,
      "sha256:" + createHash("sha256").update(readFileSync(name)).digest("hex"),
    ]),
  );
  syncAssets(expected, {
    list: () =>
      JSON.parse(
        gh("api", api + "/" + id + "/assets", "--paginate", "--slurp"),
      ).flat(),
    get: (id) => JSON.parse(gh("api", api + "/assets/" + id)),
    remove: (id) => gh("api", "--method", "DELETE", api + "/assets/" + id),
    upload: (names) => gh("release", "upload", tag, "--repo", repo, ...names),
  });
}
