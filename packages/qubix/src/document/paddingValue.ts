export type PaddingField = "paddingTop" | "paddingBottom" | "paddingLeft" | "paddingRight";

export const PADDING_FIELDS = [
  "paddingTop",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
] as const satisfies readonly PaddingField[];
