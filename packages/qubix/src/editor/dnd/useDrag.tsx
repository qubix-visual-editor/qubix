import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { startDragSession, type Preview } from "./dragSession";

import styles from "./drag.module.css";

import type { EditorDragItem } from "../../document/layerDnDTypes";
import type { Session } from "../api/useSession";

export type StartDrag = (event: ReactPointerEvent, item: EditorDragItem, label: string) => void;

export function useDrag(session: Session) {
  const [preview, setPreview] = useState<Preview>();
  const latest = useRef(session);
  const cancel = useRef<() => void>(undefined);

  useLayoutEffect(() => {
    latest.current = session;
  });

  useEffect(() => {
    return () => {
      cancel.current?.();
    };
  }, []);

  const start: StartDrag = (event, item, label) => {
    if (event.button !== 0 || !event.isPrimary) {
      return;
    }

    cancel.current?.();

    cancel.current = startDragSession(
      event,
      item,
      label,
      () => latest.current,
      setPreview,
      () => {
        cancel.current = undefined;
      },
    );
  };

  return {
    start,
    dragging: !!preview,
    overlay: preview && (
      <>
        {preview.marker && <div style={{ position: "fixed", zIndex: 5, ...preview.marker }} />}
        <div
          className={styles.ghost}
          style={{
            left: preview.left,
            top: preview.top,
          }}
        >
          <span>{preview.label}</span>
          {preview.hint && <small>{preview.hint}</small>}
        </div>
      </>
    ),
  };
}
