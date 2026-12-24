import { useCallback, useMemo, useState, type ReactNode } from "react";

import { SlotActiveKeyContext, type SlotActiveKeyContextValue } from "@/integration/slotActiveKey";

type SlotActiveKeyProviderProps = {
  children: ReactNode;
};

export function SlotActiveKeyProvider({ children }: SlotActiveKeyProviderProps) {
  const [activeKeys, setActiveKeys] = useState<Record<string, string>>({});

  const getActiveKey = useCallback((slotBlockId: string) => activeKeys[slotBlockId], [activeKeys]);

  const setActiveKey = useCallback((slotBlockId: string, childId: string) => {
    setActiveKeys((prev) => {
      if (prev[slotBlockId] === childId) {
        return prev;
      }

      return { ...prev, [slotBlockId]: childId };
    });
  }, []);

  const value = useMemo<SlotActiveKeyContextValue>(
    () => ({
      getActiveKey,
      setActiveKey,
    }),
    [getActiveKey, setActiveKey],
  );

  return <SlotActiveKeyContext.Provider value={value}>{children}</SlotActiveKeyContext.Provider>;
}
