import type { InferCatalogBlock } from "@qubix-editor/editor/catalog";
import type { shadcnCatalogGroups } from "./index";

export type ShadcnDemoQubixNode = InferCatalogBlock<
  (typeof shadcnCatalogGroups)[number]["catalog"]
>;
