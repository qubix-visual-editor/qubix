import type { InferCatalogBlock } from "@qubix-editor/editor/catalog";
import type { customQubixNodesCatalog } from "./customBlocks.catalog";

export type CustomQubixNode = InferCatalogBlock<typeof customQubixNodesCatalog>;

export type CustomQubixNodeType = CustomQubixNode["type"];
