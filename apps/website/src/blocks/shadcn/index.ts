export { shadcnActionsFormsCatalog } from "./actions-forms/catalog";
export { shadcnDisplayCatalog } from "./display/catalog";
export { shadcnOverlaysCatalog } from "./overlays/catalog";
export type { ShadcnDemoQubixNode } from "./types";

import { shadcnActionsFormsCatalog } from "./actions-forms/catalog";
import { shadcnDisplayCatalog } from "./display/catalog";
import { shadcnOverlaysCatalog } from "./overlays/catalog";

export const shadcnCatalogGroups = [
  { title: "Shadcn / Primitives", catalog: shadcnActionsFormsCatalog },
  { title: "Shadcn / Containers (slots)", catalog: shadcnDisplayCatalog },
  { title: "Shadcn / Overlays (slots)", catalog: shadcnOverlaysCatalog },
] as const;

export const shadcnQubixNodesCatalog = [
  ...shadcnActionsFormsCatalog,
  ...shadcnDisplayCatalog,
  ...shadcnOverlaysCatalog,
];
