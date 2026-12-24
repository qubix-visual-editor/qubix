import { type Mode } from "../../models/deviceModes";

import { getPreviewNodeShellWidth } from "./previewWidthOptions";

export function getPreviewNodeWidthStyle(width: number): {
  width: number;
  minWidth: number;
  maxWidth: number;
} {
  return { width, minWidth: width, maxWidth: width };
}

export function getPreviewNodeShellStyle(
  mode: Mode,
  shellWidth = getPreviewNodeShellWidth(mode),
): {
  width: number;
  minWidth: number;
  maxWidth: number;
} {
  return { width: shellWidth, minWidth: shellWidth, maxWidth: shellWidth };
}
