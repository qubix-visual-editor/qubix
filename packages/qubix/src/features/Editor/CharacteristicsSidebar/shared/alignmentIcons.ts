import {
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignHorizontalJustifyStart,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  type LucideIcon,
} from "lucide-react";

import { type Layout, type TextAlign } from "@/validation";

export const BLOCK_ALIGN_OPTIONS = ["left", "center", "right"] as const satisfies readonly Layout[];

export const TEXT_ALIGN_ICONS: Record<TextAlign, LucideIcon> = {
  left: TextAlignStart,
  center: TextAlignCenter,
  right: TextAlignEnd,
  justify: TextAlignJustify,
};

export const BLOCK_ALIGN_ICONS: Record<Layout, LucideIcon> = {
  left: AlignHorizontalJustifyStart,
  center: AlignHorizontalJustifyCenter,
  right: AlignHorizontalJustifyEnd,
};
