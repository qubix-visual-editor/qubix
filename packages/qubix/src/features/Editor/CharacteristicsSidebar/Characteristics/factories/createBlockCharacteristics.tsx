import { type QubixNode } from "@/validation";

import { type BlockCharacteristicsComponent } from "../../../lib/types/blockHelpers";
import { CharacteristicsForm } from "../form/CharacteristicsForm";
import { type CharacteristicsFieldConfig } from "../types";

export function createBlockCharacteristics(
  fields: CharacteristicsFieldConfig[],
): BlockCharacteristicsComponent<string> {
  function BlockCharacteristics({
    block,
    targetBlockIds,
  }: {
    block: QubixNode;
    targetBlockIds?: string[];
  }) {
    return <CharacteristicsForm block={block} fields={fields} targetBlockIds={targetBlockIds} />;
  }

  return BlockCharacteristics;
}
