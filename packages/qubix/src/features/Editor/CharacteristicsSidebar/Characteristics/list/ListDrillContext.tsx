import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { createListItemContext } from "../fields/createListItemContext";
import { type AnyListField, type CharacteristicsContext } from "../types";

export type ListDrillFrame = {
  field: AnyListField;
  index: number;
};

type ListDrillContextValue = {
  stack: ListDrillFrame[];
  depth: number;
  top: ListDrillFrame | null;
  push: (frame: ListDrillFrame) => void;
  /** Replace the whole stack with a single root frame (switching root list items). */
  openRoot: (frame: ListDrillFrame) => void;
  pop: () => void;
  popTo: (frameIndex: number) => void;
  reset: () => void;
  handleItemDeleted: (field: AnyListField, deletedIndex: number, listDepth: number) => void;
  handleItemMoved: (
    field: AnyListField,
    fromIndex: number,
    toIndex: number,
    listDepth: number,
  ) => void;
};

const ListDrillContext = createContext<ListDrillContextValue | null>(null);

function sameListField(a: AnyListField, b: AnyListField): boolean {
  return String(a.key) === String(b.key);
}

export function resolveListDrillParentContext(
  rootCtx: CharacteristicsContext,
  stack: ListDrillFrame[],
): CharacteristicsContext {
  return stack.reduce<CharacteristicsContext>(
    (ctx, frame) => createListItemContext(ctx, frame.field.key, frame.index),
    rootCtx,
  );
}

export function ListDrillProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<ListDrillFrame[]>([]);

  const push = useCallback((frame: ListDrillFrame) => {
    setStack((prev) => [...prev, frame]);
  }, []);

  const openRoot = useCallback((frame: ListDrillFrame) => {
    setStack([frame]);
  }, []);

  const pop = useCallback(() => {
    setStack((prev) => (prev.length === 0 ? prev : prev.slice(0, -1)));
  }, []);

  const popTo = useCallback((frameIndex: number) => {
    setStack((prev) => {
      if (frameIndex < 0) return [];
      if (frameIndex >= prev.length - 1) return prev;
      return prev.slice(0, frameIndex + 1);
    });
  }, []);

  const reset = useCallback(() => {
    setStack([]);
  }, []);

  const handleItemDeleted = useCallback(
    (field: AnyListField, deletedIndex: number, listDepth: number) => {
      setStack((prev) => {
        const frame = prev[listDepth];
        if (!frame || !sameListField(frame.field, field)) {
          return prev;
        }

        if (frame.index === deletedIndex) {
          return prev.slice(0, listDepth);
        }

        if (frame.index < deletedIndex) {
          return prev;
        }

        return prev.map((entry, index) => {
          if (
            index === listDepth &&
            sameListField(entry.field, field) &&
            entry.index > deletedIndex
          ) {
            return { ...entry, index: entry.index - 1 };
          }
          return entry;
        });
      });
    },
    [],
  );

  const handleItemMoved = useCallback(
    (field: AnyListField, fromIndex: number, toIndex: number, listDepth: number) => {
      setStack((prev) => {
        const frame = prev[listDepth];
        if (!frame || !sameListField(frame.field, field)) {
          return prev;
        }

        let nextIndex = frame.index;
        if (frame.index === fromIndex) {
          nextIndex = toIndex;
        } else if (fromIndex < frame.index && frame.index <= toIndex) {
          nextIndex = frame.index - 1;
        } else if (toIndex <= frame.index && frame.index < fromIndex) {
          nextIndex = frame.index + 1;
        }

        if (nextIndex === frame.index) {
          return prev;
        }

        return prev.map((entry, index) =>
          index === listDepth ? { ...entry, index: nextIndex } : entry,
        );
      });
    },
    [],
  );

  const value = useMemo<ListDrillContextValue>(
    () => ({
      stack,
      depth: stack.length,
      top: stack.length > 0 ? (stack[stack.length - 1] ?? null) : null,
      push,
      openRoot,
      pop,
      popTo,
      reset,
      handleItemDeleted,
      handleItemMoved,
    }),
    [stack, push, openRoot, pop, popTo, reset, handleItemDeleted, handleItemMoved],
  );

  return <ListDrillContext.Provider value={value}>{children}</ListDrillContext.Provider>;
}

export function useListDrill(): ListDrillContextValue {
  const value = useContext(ListDrillContext);
  if (!value) {
    throw new Error("useListDrill must be used within a ListDrillProvider");
  }
  return value;
}
