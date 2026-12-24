import { createContext, useContext, useMemo, type ReactNode } from "react";

import { type QubixNode } from "@/validation";

export type PreviewCanvasData = {
  blocks: QubixNode[];
  previewEnabled: boolean;
};

export const PreviewCanvasDataContext = createContext<PreviewCanvasData | null>(null);

export function usePreviewCanvasData(): PreviewCanvasData {
  const data = useContext(PreviewCanvasDataContext);

  if (!data) {
    throw new Error("usePreviewCanvasData must be used within PreviewCanvasDataProvider");
  }

  return data;
}

type PreviewCanvasDataProviderProps = {
  blocks: QubixNode[];
  previewEnabled: boolean;
  children: ReactNode;
};

export function PreviewCanvasDataProvider({
  blocks,
  previewEnabled,
  children,
}: PreviewCanvasDataProviderProps) {
  const value = useMemo(() => ({ blocks, previewEnabled }), [blocks, previewEnabled]);

  return (
    <PreviewCanvasDataContext.Provider value={value}>{children}</PreviewCanvasDataContext.Provider>
  );
}
