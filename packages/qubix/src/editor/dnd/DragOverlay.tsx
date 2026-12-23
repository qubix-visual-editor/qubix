import { useSyncExternalStore } from "react";

import styles from "./drag.module.css";

import type { Preview } from "./dragSession";

type PreviewStore = {
  subscribe: (listener: () => void) => () => void;
  getPreview: () => Preview | undefined;
};

export function DragOverlay({ store }: { store: PreviewStore }) {
  const preview = useSyncExternalStore(store.subscribe, store.getPreview, store.getPreview);

  if (!preview) return null;

  return (
    <>
      {preview.marker && <div style={{ position: "fixed", zIndex: 5, ...preview.marker }} />}
      <div
        className={styles.ghost}
        style={{ transform: `translate3d(${preview.left}px, ${preview.top}px, 0)` }}
      >
        <span>{preview.label}</span>
        {preview.hint && <small>{preview.hint}</small>}
      </div>
    </>
  );
}
