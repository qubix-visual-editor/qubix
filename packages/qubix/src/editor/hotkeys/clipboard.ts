import { createQubixNodeSchemaFromCatalog } from "../../catalog";

import type { QubixNodeCatalogItem } from "../../runtime/blockCatalog";
import type { ValidateConfigFn, ValidateConfigInput } from "../../runtime/publicCatalogTypes";
import type { PageConfig, QubixNode } from "../../validation";

export type ClipboardPayload =
  | { kind: "page"; config: PageConfig }
  | { kind: "block"; block: QubixNode };

function parseJson(text: string) {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function isPageLike(
  value: unknown,
): value is { version?: string; blocks: unknown; modals?: unknown } {
  return Boolean(
    value &&
    typeof value === "object" &&
    "blocks" in value &&
    Array.isArray((value as { blocks: unknown }).blocks),
  );
}

export async function copyBlockToClipboard(block: QubixNode) {
  await navigator.clipboard.writeText(JSON.stringify(block, null, 2));
}

export function parseClipboardPayload<Node extends QubixNode>(
  text: string,
  catalog: QubixNodeCatalogItem<Node>[],
  validateConfig: ValidateConfigFn<Node>,
): ClipboardPayload | null {
  const parsed = parseJson(text.trim());

  if (!parsed) {
    return null;
  }

  if (isPageLike(parsed)) {
    const result = validateConfig({
      version: parsed.version,
      blocks: parsed.blocks as Node[],
      modals: (parsed.modals ?? {}) as ValidateConfigInput<Node>["modals"],
    });

    if (result.success) {
      return { kind: "page", config: result.data as PageConfig };
    }
  }

  if (!catalog.length) {
    return null;
  }

  const block = createQubixNodeSchemaFromCatalog(catalog).safeParse(parsed);

  return block.success ? { kind: "block", block: block.data as QubixNode } : null;
}
