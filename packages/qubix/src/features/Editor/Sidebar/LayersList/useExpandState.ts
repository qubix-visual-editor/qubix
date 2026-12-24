import { useCallback, useState } from "react";

export function useExpandState() {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = useCallback((id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return {
    collapsedIds,
    toggleExpanded,
  };
}
