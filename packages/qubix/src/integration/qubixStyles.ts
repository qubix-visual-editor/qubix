import { getValueForMode } from "../document/deviceValue";

import type { DeviceStyles, QubixStyles } from "../validation/styles";
import type { CSSProperties } from "react";

export function getStylesForMode(styles: QubixStyles, mode: "desktop" | "mobile"): DeviceStyles {
  const result: DeviceStyles = {};

  for (const [key, tuple] of Object.entries(styles)) {
    if (!tuple) continue;

    const value = getValueForMode<string | number>(tuple, mode);

    if (value !== undefined) Object.assign(result, { [key]: value });
  }

  return result;
}

// Emit longhands so removing one override in React never clears its siblings.
export function getQubixStyle(styles: DeviceStyles): CSSProperties {
  const {
    background,
    backgroundImage,
    backgroundSize,
    backgroundTileSize,
    backgroundPosition,
    backgroundRepeat,
    borderWidth,
    borderRadius,
    ...rest
  } = styles;

  const result: CSSProperties = {};

  if (borderWidth != null)
    for (const edge of ["Top", "Right", "Bottom", "Left"] as const)
      result[`border${edge}Width`] = borderWidth;

  if (borderRadius != null)
    for (const corner of ["TopLeft", "TopRight", "BottomLeft", "BottomRight"] as const)
      result[`border${corner}Radius`] = borderRadius;

  Object.assign(result, rest);

  const layers: string[] = [];

  if (background) layers.push(background);

  if (backgroundImage) {
    const url = backgroundImage.replace(/["\\]/g, "\\$&").replace(/[\r\n]/g, "");

    layers.push(`url("${url}")`);

    const tile = backgroundSize === "tile";
    const size = tile ? `${backgroundTileSize ?? 64}px auto` : (backgroundSize ?? "cover");
    const layer = (base: string, value: string) => (background ? `${base}, ${value}` : value);

    result.backgroundSize = layer("auto", size);
    result.backgroundPosition = layer("center", backgroundPosition ?? "center");
    result.backgroundRepeat = layer(
      "no-repeat",
      backgroundRepeat ?? (tile ? "repeat" : "no-repeat"),
    );
  }

  if (layers.length) result.backgroundImage = layers.join(", ");

  return result;
}
