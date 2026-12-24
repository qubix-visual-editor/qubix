/**
 * Editor domain glossary:
 * - **block / QubixNode** — a node in the page config tree
 * - **frame** — editor chrome around a block (selection, overlay, `frame*` events)
 * - **canvas** — either page `blocks` or the active modal’s block list
 */
export * from "./pageConfig";
export * from "./frameChanged";
export * from "./deviceModes";
export * from "./mode";
export * from "./theme";
export * from "./framesHistory";
