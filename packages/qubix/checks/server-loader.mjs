import assert from "node:assert/strict";

// Node's require.cache only tracks CommonJS. Inspect ESM resolutions as well.
export async function resolve(specifier, context, nextResolve) {
  const resolved = await nextResolve(specifier, context);
  assert.doesNotMatch(resolved.url, /\/(react|react-dom|lucide-react|@heroui|@tiptap)\/|\.s?css$/);
  return resolved;
}
