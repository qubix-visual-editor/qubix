import type { DeviceLayout } from "@/validation";
import type { Properties as CSSProperties } from "csstype";

export type QubixLayoutStyle = CSSProperties<string | number> & {
  "--qubix-max-width"?: string;
  "--qubix-height"?: string;
  "--qubix-padding-top"?: string;
  "--qubix-padding-bottom"?: string;
  "--qubix-padding-left"?: string;
  "--qubix-padding-right"?: string;
};

export const QUBIX_LAYOUT_VAR_DEFAULTS: QubixLayoutStyle = {
  "--qubix-padding-top": "initial",
  "--qubix-padding-bottom": "initial",
  "--qubix-padding-left": "initial",
  "--qubix-padding-right": "initial",
  "--qubix-max-width": "initial",
  "--qubix-height": "initial",
};

const toPaddingValue = (value?: string): string | undefined => {
  if (value == null) {
    return undefined;
  }

  return `${value}px`;
};

export function getQubixLayoutStyle(layout?: DeviceLayout): QubixLayoutStyle {
  return {
    ...(layout?.paddingTop != null && { "--qubix-padding-top": toPaddingValue(layout.paddingTop) }),
    ...(layout?.paddingBottom != null && {
      "--qubix-padding-bottom": toPaddingValue(layout.paddingBottom),
    }),
    ...(layout?.paddingLeft != null && {
      "--qubix-padding-left": toPaddingValue(layout.paddingLeft),
    }),
    ...(layout?.paddingRight != null && {
      "--qubix-padding-right": toPaddingValue(layout.paddingRight),
    }),
    ...(layout?.maxWidth != null &&
      layout.maxWidth > 0 && { "--qubix-max-width": `${layout.maxWidth}px` }),
    ...(layout?.height != null && layout.height > 0 && { "--qubix-height": `${layout.height}px` }),
  };
}
