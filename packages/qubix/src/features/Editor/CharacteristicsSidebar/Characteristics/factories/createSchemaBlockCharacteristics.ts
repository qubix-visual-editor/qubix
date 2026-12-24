import { type BlockCharacteristicsComponent } from "../../../lib/types/blockHelpers";
import { type BlockProps, type CharacteristicsFieldConfig } from "../types";

import { createBlockCharacteristics } from "./createBlockCharacteristics";
import { createFieldsFromSchema } from "./createFieldsFromSchema";

export type SchemaBlockCharacteristicsEntry = {
  type: string;
  schema: unknown;
  defaultProps?: Partial<BlockProps>;
  fieldsBefore?: CharacteristicsFieldConfig<string>[];
  customFields?: CharacteristicsFieldConfig<string>[];
};

export function createSchemaBlockCharacteristics({
  schema,
  defaultProps,
  fieldsBefore = [],
  customFields = [],
}: SchemaBlockCharacteristicsEntry): BlockCharacteristicsComponent<string> {
  return createBlockCharacteristics([
    ...fieldsBefore,
    ...createFieldsFromSchema<string>(schema, defaultProps),
    ...customFields,
  ] as CharacteristicsFieldConfig[]);
}
