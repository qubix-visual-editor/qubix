/** Blocks whose size follows content — height/padding drag handles are noise. */
const CONTENT_SIZED_BLOCK_TYPES = new Set(["text", "richText"]);

export function isContentSizedBlock(type: string): boolean {
  return CONTENT_SIZED_BLOCK_TYPES.has(type);
}
