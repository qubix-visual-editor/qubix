import { applyPreparedDrop } from "../core/commands/drop";
import { prepareDrop, type PreparedDrop } from "../core/commands/dropPosition";

import { createDropGap } from "./dropGap";
import { visibleChildIds } from "./dropLayout";
import { hitTest, type DropHit } from "./geometry";

import type { EditorDragItem } from "../../document/layerDnDTypes";
import type { Session } from "../api/useSession";
import type { CSSProperties } from "react";

export type Preview = {
  left: number;
  top: number;
  label: string;
  hint?: string;
  marker?: CSSProperties;
};

const DRAG_THRESHOLD = 5;
const AUTO_SCROLL_EDGE = 32;
const AUTO_SCROLL_STEP = 10;
const PREVIEW_FLIP_TOP = 76;
const PREVIEW_FLIP_BOTTOM = 90;
const LAYERS_PREVIEW_OFFSET = 234;
const PREVIEW_MIN_LEFT = 4;
const PREVIEW_RIGHT_INSET = 228;
const PREVIEW_POINTER_OFFSET_X = 14;
const PREVIEW_ABOVE_OFFSET = 74;
const PREVIEW_BELOW_OFFSET = 20;

function layerScrollArea(scope: string, element: Element | null) {
  return element?.closest<HTMLElement>(
    `[data-qubix-embedded-ui="${CSS.escape(scope)}"] [data-layer-scroll]`,
  );
}

function autoScrollDelta(box: DOMRect | undefined, y: number) {
  if (y < (box?.top ?? 0) + AUTO_SCROLL_EDGE) {
    return -AUTO_SCROLL_STEP;
  }

  if (y > (box?.bottom ?? innerHeight) - AUTO_SCROLL_EDGE) {
    return AUTO_SCROLL_STEP;
  }

  return 0;
}

function previewPlacement(box: DOMRect | undefined, x: number, y: number, hit?: DropHit) {
  const above =
    y > PREVIEW_FLIP_TOP &&
    (hit?.position.side !== "before" || y + PREVIEW_FLIP_BOTTOM > innerHeight);
  const left =
    box && box.left > LAYERS_PREVIEW_OFFSET
      ? box.left - LAYERS_PREVIEW_OFFSET
      : Math.max(
          PREVIEW_MIN_LEFT,
          Math.min(innerWidth - PREVIEW_RIGHT_INSET, x + PREVIEW_POINTER_OFFSET_X),
        );

  return {
    left,
    top: above ? y - PREVIEW_ABOVE_OFFSET : y + PREVIEW_BELOW_OFFSET,
  };
}

function suppressNextClick() {
  const block = (event: MouseEvent) => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  window.addEventListener("click", block, { capture: true, once: true });
  setTimeout(() => window.removeEventListener("click", block, true), 0);
}

type PreviewTarget = { hit: DropHit; drop: PreparedDrop };

function samePosition(a: DropHit["position"], b: DropHit["position"]) {
  return (
    a.id === b.id &&
    a.modalId === b.modalId &&
    a.tree === b.tree &&
    a.side === b.side &&
    a.visibleIds?.length === b.visibleIds?.length &&
    (!a.visibleIds || a.visibleIds.every((id, i) => id === b.visibleIds?.[i]))
  );
}

function commitDrop(session: Session, drop: PreparedDrop) {
  const { item } = drop;
  const { next, id } = applyPreparedDrop(drop, (type) => session.environment.createBlock(type));

  if (!session.commit(next)) return;

  if (item.type === "layer") session.selectIds(item.ids, item.id);
  else session.selectBlock(id);
}

export function startDragSession(
  event: Pick<PointerEvent, "clientX" | "clientY" | "pointerId">,
  item: EditorDragItem,
  label: string,
  getSession: () => Session,
  setPreview: (value?: Preview) => void,
  onStop: () => void,
) {
  const { clientX, clientY, pointerId } = event;
  let x = clientX;
  let y = clientY;
  let dragging = false;
  let frame = 0;
  const controller = new AbortController();
  const options = { signal: controller.signal, capture: true };
  const gap = createDropGap(label);
  let shown: { x: number; y: number; target?: PreviewTarget } | undefined;

  const resolve = (element = document.elementFromPoint(x, y)) => {
    const { environment } = getSession();
    const previous = shown?.target;
    const overGap = gap.underPointer(element);
    let hit = overGap ?? hitTest(environment, x, y, element);

    // Keep a stable slot, but measure a new canvas target without the old gap's displacement.
    if (!overGap && previous?.hit.destination && (!hit || !gap.matches(hit))) {
      gap.clear();
      hit = hitTest(environment, x, y);
    }

    if (!hit) return;

    if (overGap?.destination) {
      const visibleIds = visibleChildIds(overGap.destination.parent, environment.scope);

      hit = { ...overGap, position: { ...overGap.position, visibleIds } };
    }

    const drop =
      previous?.drop.config === environment.pageConfig &&
      samePosition(previous.hit.position, hit.position)
        ? previous.drop
        : prepareDrop(environment.pageConfig, item, hit.position);

    if (drop) return { hit, drop };
  };

  const paint = () => {
    const { scope } = getSession().environment;
    const element = document.elementFromPoint(x, y);
    const area = layerScrollArea(scope, element);
    const box = area?.getBoundingClientRect();
    const delta = autoScrollDelta(box, y);

    if (delta) {
      (area ?? window).scrollBy(0, delta);
    }

    const target = resolve(delta ? undefined : element);

    shown = { x, y, target };
    const hit = target?.hit;
    const placement = previewPlacement(box, x, y, hit);

    setPreview({
      ...placement,
      label,
      hint: hit?.hint,
      marker: gap.show(hit),
    });

    frame = delta ? requestAnimationFrame(paint) : 0;
  };

  const move = (pointerEvent: PointerEvent) => {
    if (pointerEvent.pointerId !== pointerId) {
      return;
    }

    x = pointerEvent.clientX;
    y = pointerEvent.clientY;

    if (!dragging && Math.hypot(x - clientX, y - clientY) < DRAG_THRESHOLD) {
      return;
    }

    dragging = true;
    pointerEvent.preventDefault();

    if (!frame) {
      frame = requestAnimationFrame(paint);
    }
  };

  const stop = () => {
    if (controller.signal.aborted) return;

    controller.abort();
    gap.clear();
    cancelAnimationFrame(frame);
    onStop();

    if (!dragging) {
      return;
    }

    setPreview(undefined);
    suppressNextClick();
  };

  const up = (pointerEvent: PointerEvent) => {
    if (pointerEvent.pointerId !== pointerId) {
      return;
    }

    x = pointerEvent.clientX;
    y = pointerEvent.clientY;
    // Keep a painted destination, including a release directly over its gap.
    const painted = shown?.x === x && shown.y === y;
    const target = dragging && (painted ? shown?.target : resolve());

    stop();

    if (!target) return;

    const session = getSession();
    const config = session.environment.pageConfig;
    // A controlled host can replace the document between paint and pointerup.
    const drop =
      target.drop.config === config ? target.drop : prepareDrop(config, item, target.hit.position);

    if (drop) commitDrop(session, drop);
  };

  const refresh = () => {
    if (dragging && !frame) {
      frame = requestAnimationFrame(paint);
    }
  };

  window.addEventListener("scroll", refresh, options);
  window.addEventListener("resize", refresh, options);
  window.addEventListener("pointermove", move, options);
  window.addEventListener("pointerup", up, options);
  window.addEventListener("pointercancel", stop, options);
  // A catalog button blurs when the tree replaces it. Only window blur cancels the drag.
  window.addEventListener("blur", stop, { signal: controller.signal });
  window.addEventListener(
    "keydown",
    (keyboardEvent) => {
      if (keyboardEvent.key === "Escape") {
        keyboardEvent.preventDefault();
        stop();
      }
    },
    options,
  );
  return stop;
}
