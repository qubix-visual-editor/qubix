import { createQubixNodeSchemaFromCatalog, type QubixNodeCatalogItem } from "../catalog";
import { createPageConfigSchema, type QubixNode } from "../validation";

import { type ValidateConfigFn, type ValidateConfigInput } from "./publicCatalogTypes";

type CreatePageConfigValidatorFromCatalogParams<Node extends QubixNode = QubixNode> = {
  catalog: QubixNodeCatalogItem<Node>[];
  defaultVersion?: string;
};

export function createPageConfigValidatorFromCatalog<Node extends QubixNode = QubixNode>({
  catalog,
  defaultVersion = "1.0.0",
}: CreatePageConfigValidatorFromCatalogParams<Node>): ValidateConfigFn<Node> {
  const blockSchema = createQubixNodeSchemaFromCatalog(catalog);
  const qubixSchemas = Object.fromEntries(
    catalog.map((item) => [item.type, [item.schema, item.defaultProps] as const]),
  ) as Record<Node["type"], [QubixNodeCatalogItem<Node>["schema"], Node["props"]]>;
  const { pageConfigSchema } = createPageConfigSchema(blockSchema, qubixSchemas);

  return ({ version = defaultVersion, blocks, modals = {} }: ValidateConfigInput<Node>) => {
    return pageConfigSchema.safeParse({
      version,
      blocks,
      modals,
    });
  };
}
