import { createContext, useCallback, useContext, useState } from "react";

import { useQubixContext } from "./useQubix";

export type SlotActiveKeyContextValue = {
  getActiveKey: (slotBlockId: string) => string | undefined;
  setActiveKey: (slotBlockId: string, childId: string) => void;
};

export const SlotActiveKeyContext = createContext<SlotActiveKeyContextValue | null>(null);

export function resolveSlotActiveKey(activeKey: string, itemKeys: string[]): string {
  if (itemKeys.length === 0) {
    return "";
  }

  return itemKeys.includes(activeKey) ? activeKey : (itemKeys[0] ?? "");
}

export function useSlotActiveKey(
  slotBlockId: string | undefined,
  itemKeys: string[],
): [string, (key: string) => void] {
  const sync = useContext(SlotActiveKeyContext);
  const { previewEnabled } = useQubixContext();
  const defaultKey = itemKeys[0] ?? "";
  const [localKey, setLocalKey] = useState(defaultKey);

  const shouldSync = Boolean(!previewEnabled && slotBlockId && sync);

  const storedKey =
    shouldSync && slotBlockId ? (sync!.getActiveKey(slotBlockId) ?? defaultKey) : localKey;
  const activeKey = resolveSlotActiveKey(storedKey, itemKeys);

  const setActiveKey = useCallback(
    (key: string) => {
      if (shouldSync && slotBlockId) {
        sync!.setActiveKey(slotBlockId, key);
      } else {
        setLocalKey(key);
      }
    },
    [shouldSync, slotBlockId, sync],
  );

  return [activeKey, setActiveKey];
}
