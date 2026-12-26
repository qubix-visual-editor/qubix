import type { QubixLayout } from "@qubix-editor/editor/validation";

export const SECTION_DEFAULT_LAYOUT = {
  alignment: ["center"],
} satisfies QubixLayout;

export function createSectionQubixNodeDefaults() {
  return {
    layout: SECTION_DEFAULT_LAYOUT,
  };
}
