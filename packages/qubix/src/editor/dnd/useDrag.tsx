import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { DragOverlay } from "./DragOverlay";
import { startDragSession, type Preview } from "./dragSession";

import type { EditorDragItem } from "../../document/layerDnDTypes";
import type { Session } from "../api/useSession";

export type StartDrag = (event: ReactPointerEvent, item: EditorDragItem, label: string) => void;

function createPreviewStore() {
  let preview: Preview | undefined;

  const listeners = new Set<() => void>();

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
    getPreview: () => preview,
    isDragging: () => !!preview,
    setPreview(value?: Preview) {
      preview = value;
      listeners.forEach((listener) => listener());
    },
  };
}

export function useDrag(session: Session) {
  const [store] = useState(createPreviewStore);
  const dragging = useSyncExternalStore(store.subscribe, store.isDragging, store.isDragging);
  const latest = useRef(session);
  const cancel = useRef<() => void>(undefined);

  const start: StartDrag = (event, item, label) => {
    if (event.button !== 0 || !event.isPrimary || latest.current.api.repairing) {
      return;
    }

    cancel.current?.();

    cancel.current = startDragSession(
      event,
      item,
      label,
      () => latest.current,
      store.setPreview,
      () => {
        cancel.current = undefined;
      },
    );
  };

  useLayoutEffect(() => {
    latest.current = session;
  });

  useEffect(() => {
    if (session.api.repairing) {
      cancel.current?.();
    }
  }, [session.api.repairing]);

  useEffect(() => {
    return () => {
      cancel.current?.();
    };
  }, []);

  return {
    start,
    dragging,
    overlay: <DragOverlay store={store} />,
  };
}
