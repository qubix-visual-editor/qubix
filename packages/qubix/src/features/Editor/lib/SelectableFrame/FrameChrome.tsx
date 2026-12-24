import { type ReactNode } from "react";

import { EditorSelectionOverlay } from "../EditorSelectionOverlay";

export function FrameChrome({
  children,
  frameId,
  overlayVariant,
}: {
  children: ReactNode;
  frameId: string;
  overlayVariant: "hover" | "selected" | "drop" | false;
}) {
  return (
    <>
      {children}
      <EditorSelectionOverlay frameId={frameId} variant={overlayVariant} />
    </>
  );
}
