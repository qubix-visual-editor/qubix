import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { type Mode } from "../../models/deviceModes";

export type PreviewScrollRequest = {
  mode: Mode;
  blockId: string;
};

type PreviewScrollRequestContextValue = {
  scrollRequest: PreviewScrollRequest | null;
  requestScrollToBlock: (request: PreviewScrollRequest) => void;
};

const PreviewScrollRequestContext = createContext<PreviewScrollRequestContextValue | null>(null);

export function usePreviewScrollRequest(): PreviewScrollRequestContextValue {
  const value = useContext(PreviewScrollRequestContext);

  if (!value) {
    throw new Error("usePreviewScrollRequest must be used within PreviewScrollRequestProvider");
  }

  return value;
}

type PreviewScrollRequestProviderProps = {
  children: ReactNode;
};

export function PreviewScrollRequestProvider({ children }: PreviewScrollRequestProviderProps) {
  const [scrollRequest, setScrollRequest] = useState<PreviewScrollRequest | null>(null);

  const requestScrollToBlock = useCallback((request: PreviewScrollRequest) => {
    setScrollRequest(request);
  }, []);

  const value = useMemo(
    () => ({
      scrollRequest,
      requestScrollToBlock,
    }),
    [requestScrollToBlock, scrollRequest],
  );

  return (
    <PreviewScrollRequestContext.Provider value={value}>
      {children}
    </PreviewScrollRequestContext.Provider>
  );
}
