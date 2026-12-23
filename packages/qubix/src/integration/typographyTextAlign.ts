import { type DeviceLayout, type DeviceTuple, type TextAlign } from "@/validation";

import { getValueForMode } from "./utils";

type TypographyTextAlignProps = {
  textAlign?: DeviceTuple<TextAlign> | readonly TextAlign[] | TextAlign;
};

export function resolveTypographyTextAlign(
  props: TypographyTextAlignProps,
  layout?: Partial<DeviceLayout>,
  mode: "desktop" | "mobile" = "desktop",
): TextAlign {
  if (props.textAlign != null) {
    if (typeof props.textAlign === "string") {
      return props.textAlign;
    }

    if (props.textAlign.length > 0) {
      const fromProp = getValueForMode(props.textAlign as DeviceTuple<TextAlign>, mode);

      if (fromProp !== undefined) {
        return fromProp;
      }
    }
  }

  return layout?.alignment ?? "left";
}
