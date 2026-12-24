import type { QubixLayout, QubixNode } from "@qubix-editor/editor/validation";

export const SECTION_DEFAULT_LAYOUT = {
  alignment: ["center"],
} satisfies QubixLayout;

export function createSectionQubixNodeDefaults(): QubixNode {
  return {
    layout: SECTION_DEFAULT_LAYOUT,
  } as QubixNode;
}
