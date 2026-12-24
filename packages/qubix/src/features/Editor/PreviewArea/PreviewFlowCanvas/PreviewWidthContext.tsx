import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { type Mode } from "../../models/deviceModes";

import { DEFAULT_PREVIEW_WIDTHS } from "./previewWidthOptions";

export type PreviewWidthContextValue = {
  previewWidths: Record<Mode, number>;
  changePreviewWidth: (mode: Mode, width: number) => void;
};

export const PreviewWidthContext = createContext<PreviewWidthContextValue | null>(null);

export function usePreviewWidth(): PreviewWidthContextValue {
  const value = useContext(PreviewWidthContext);

  if (!value) {
    throw new Error("usePreviewWidth must be used within PreviewWidthProvider");
  }

  return value;
}

export function PreviewWidthProvider({ children }: { children: ReactNode }) {
  const [previewWidths, setPreviewWidths] = useState<Record<Mode, number>>(DEFAULT_PREVIEW_WIDTHS);

  const changePreviewWidth = useCallback((mode: Mode, width: number) => {
    setPreviewWidths((current) => ({ ...current, [mode]: width }));
  }, []);

  const value = useMemo(
    () => ({
      previewWidths,
      changePreviewWidth,
    }),
    [previewWidths, changePreviewWidth],
  );

  return <PreviewWidthContext.Provider value={value}>{children}</PreviewWidthContext.Provider>;
}
