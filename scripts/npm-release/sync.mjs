import assert from "node:assert/strict";
import { parts, prepare } from "./release.mjs";

export async function syncVersions(root, version) {
  const target = parts(version);
  return prepare(version, root, (current) => {
    const previous = parts(current);
    const index = previous.findIndex((value, i) => value !== target[i]);
    assert(index === -1 || previous[index] < target[index], "Refusing version downgrade");
  });
}
