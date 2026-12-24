import type { QubixNode, DeviceLayout } from "@/validation";
import type { ReactNode } from "react";

export type SlotContainerProps = {
  layout?: DeviceLayout;
  children?: ReactNode | ReactNode[] | QubixNode[];
};

/** Editor-only props injected by SlotRenderer for slot blocks. */
export type SlotEditorProps = {
  /** Titles derived from child layerTitle values. */
  panelTitles?: string[];
  /** Block id for syncing active panel across desktop/mobile previews. */
  editorSlotBlockId?: string;
};

export type SlotBlockProps = SlotContainerProps & SlotEditorProps;
