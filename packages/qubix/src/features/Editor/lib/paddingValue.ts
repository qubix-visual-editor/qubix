export type PaddingField = "paddingTop" | "paddingBottom" | "paddingLeft" | "paddingRight";

export const PADDING_FIELDS = [
  "paddingTop",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
] as const satisfies readonly PaddingField[];

export type PaddingChange = Partial<Record<PaddingField, string>>;

export function formatPaddingPixels(px: number): string {
  return String(Math.max(0, Math.round(px)));
}

export function parsePaddingValue(value: string | undefined): number {
  if (value == null) {
    return 0;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

export type PaddingInsets = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export function getPaddingInsets(layout: {
  paddingTop?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  paddingRight?: string;
}): PaddingInsets {
  return {
    top: parsePaddingValue(layout.paddingTop),
    right: parsePaddingValue(layout.paddingRight),
    bottom: parsePaddingValue(layout.paddingBottom),
    left: parsePaddingValue(layout.paddingLeft),
  };
}

export const oppositePaddingField: Record<PaddingField, PaddingField> = {
  paddingTop: "paddingBottom",
  paddingBottom: "paddingTop",
  paddingLeft: "paddingRight",
  paddingRight: "paddingLeft",
};

export function hasPaddingInsets(insets: PaddingInsets): boolean {
  return insets.top > 0 || insets.right > 0 || insets.bottom > 0 || insets.left > 0;
}
