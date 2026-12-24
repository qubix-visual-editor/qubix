import { toast } from "@heroui/react";
import { t } from "@qubix-editor/locale";

import { type QubixNode, type EditorSchemaContract, type PageConfig } from "@/validation";

function saveParse(clipboardText: string) {
  try {
    return JSON.parse(clipboardText);
  } catch (_err) {
    return null;
  }
}

export function parseAndValidateClipboardData(
  clipboardText: string,
  schemas: EditorSchemaContract,
): PageConfig | QubixNode | void {
  if (!clipboardText.trim()) {
    throw new Error("no_data");
  }

  const parsedData: unknown = saveParse(clipboardText);
  const pageConfigResult = schemas.pageConfigSchema.safeParse(parsedData);

  if (pageConfigResult.success) {
    const config = pageConfigResult.data;

    return config as PageConfig;
  }

  const block = schemas.blockSchema.safeParse(parsedData);

  if (!pageConfigResult.success && !block.success) {
    toast.danger(t("clipboard.invalidTitle"), {
      description: t("clipboard.invalidDescription"),
    });
  }

  if (block.success) {
    return block.data;
  }
}

export async function copyBlockToClipboard(block: QubixNode): Promise<void> {
  const blockJson = JSON.stringify(block, null, 2);

  await navigator.clipboard.writeText(blockJson);
}
