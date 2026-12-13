import test from "node:test";
import assert from "node:assert/strict";
import { syncAssets } from "../scripts/upload.mjs";

const expected = new Map([
  ["existing", "sha256:a"],
  ["retry", "sha256:b"],
  ["missing", "sha256:c"],
]);
const uploaded = {
  id: 1,
  name: "existing",
  state: "uploaded",
  digest: "sha256:a",
  size: 7,
};
const empty = { id: 2, name: "retry", state: "starter", digest: null, size: 0 };
function fixture(files, refresh = empty) {
  const actions = [];
  const remote = {
    list: () => files,
    get: () => refresh,
    remove(id) {
      actions.push(["remove", id]);
      files = files.filter((f) => f.id !== id);
    },
    upload(names) {
      actions.push(["upload", ...names]);
      for (const name of names)
        files.push({ ...uploaded, name, digest: expected.get(name) });
    },
  };
  return { actions, remote };
}
test("repairs an empty starter and a missing asset, then reruns without writes", () => {
  const { actions, remote } = fixture([
    uploaded,
    empty,
    { ...empty, name: "unrelated", id: 3 },
  ]);
  syncAssets(expected, remote);
  syncAssets(expected, remote);
  assert.deepEqual(actions, [
    ["remove", 2],
    ["upload", "retry", "missing"],
  ]);
});
test("preflights the whole set before replacing a starter", () => {
  for (const asset of [
    { ...uploaded, digest: null },
    { ...uploaded, digest: "sha256:different" },
    { ...uploaded, state: "starter" },
    { ...uploaded, state: "new", size: 0, digest: null },
  ]) {
    const { actions, remote } = fixture([empty, asset]);
    assert.throws(() => syncAssets(expected, remote), /existing/);
    assert.deepEqual(actions, []);
  }
});
test("leaves a starter alone if the upload finished during recovery", () => {
  const { actions, remote } = fixture([empty], {
    ...uploaded,
    id: 2,
    name: "retry",
  });
  assert.throws(() => syncAssets(expected, remote), /retry/);
  assert.deepEqual(actions, []);
});
test("missing remote uploads prevent publication", () => {
  const { remote } = fixture([uploaded]);
  remote.upload = () => {};
  assert.throws(() => syncAssets(expected, remote), /retry/);
});
