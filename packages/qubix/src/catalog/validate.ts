import { createPageConfigSchema, type QubixNode } from "../validation";

import { createQubixNodeSchemaFromCatalog, type DocumentCatalogItem } from "./documentCatalog";

import type { PageConfigWithQubixNodes } from "../validation";
import type * as z from "zod/mini";

export type ValidateConfigInput<Node extends QubixNode = QubixNode> = {
  version?: string;
  vars?: Record<string, string>;
  blocks: Node[];
  modals?: PageConfigWithQubixNodes<Node>["modals"];
};

export type ValidateConfigFn<Node extends QubixNode = QubixNode> = (
  pageConfig: ValidateConfigInput<Node>,
) => z.core.util.SafeParseResult<PageConfigWithQubixNodes<Node>>;

type CreatePageConfigValidatorFromCatalogParams<Node extends QubixNode = QubixNode> = {
  catalog: DocumentCatalogItem<Node>[];
  defaultVersion?: string;
};

export function createPageConfigValidatorFromCatalog<Node extends QubixNode = QubixNode>({
  catalog,
  defaultVersion = "1.0.0",
}: CreatePageConfigValidatorFromCatalogParams<Node>): ValidateConfigFn<Node> {
  const blockSchema = createQubixNodeSchemaFromCatalog(catalog);
  const qubixSchemas = Object.fromEntries(
    catalog.map((item) => [item.type, [item.schema, item.defaultProps] as const]),
  ) as Record<Node["type"], [DocumentCatalogItem<Node>["schema"], Node["props"]]>;
  const { pageConfigSchema } = createPageConfigSchema(blockSchema, qubixSchemas);

  return (input: ValidateConfigInput<Node>) => {
    if (!input || typeof input !== "object") return pageConfigSchema.safeParse(input);

    const { version = defaultVersion, blocks, modals = {} } = input;

    return pageConfigSchema.safeParse({
      ...input,
      version,
      blocks,
      modals,
    });
  };
}
