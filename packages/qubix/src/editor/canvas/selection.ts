import { useLayoutEffect, type RefObject } from "react";

import { canvasScale } from "../../integration/qubixContainer";

import { positionLinkHint } from "./linkHint";

const marker = "[data-qubix-node-id][data-qubix-node-scope]";

export function findTarget(scope: string, id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(
    `[data-qubix-node-scope="${CSS.escape(scope)}"][data-qubix-node-id="${CSS.escape(id)}"]`,
  );
}

export function targetAt(element: Element, scope: string) {
  const target = element.closest<HTMLElement>(marker);

  return target?.dataset.qubixNodeScope === scope ? target : null;
}

function renderedBoxes(element: Element): Element[] {
  return getComputedStyle(element).display === "contents"
    ? Array.from(element.children).flatMap(renderedBoxes)
    : [element];
}

export function scrollTargetIntoView(target: HTMLElement) {
  const rect = targetRect(target);

  if (!rect || !(rect.top < 78 || rect.bottom > window.innerHeight)) {
    return;
  }

  const surface = target.getClientRects().length ? target : target.querySelector("*");

  surface?.scrollIntoView({ block: "center", inline: "nearest" });
}

export function targetRect(target: HTMLElement) {
  return bounds(renderedBoxes(target));
}

function bounds(
  boxes: Element[],
  measure: (box: Element) => DOMRect = (box) => box.getBoundingClientRect(),
) {
  const rects = boxes
    .filter((box) => getComputedStyle(box).visibility === "visible")
    .map(measure)
    .filter((rect) => rect.width && rect.height);

  if (!rects.length) return null;

  const left = Math.min(...rects.map((rect) => rect.left));
  const top = Math.min(...rects.map((rect) => rect.top));
  const right = Math.max(...rects.map((rect) => rect.right));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));

  return new DOMRect(left, top, right - left, bottom - top);
}

function measureOverlayRoot(root: Element, observed: Element[]) {
  // Rich Text wraps its prose in a fit-content container for text alignment.
  if (root.matches('[data-qubix-root][data-type="richText"]')) return root.getBoundingClientRect();

  const container = Array.from(root.children).find(
    (child) =>
      !child.matches(marker) &&
      getComputedStyle(child).getPropertyValue("--qubix-overlay-container").trim() === "1",
  );

  if (!container) return root.getBoundingClientRect();

  observed.push(container);

  const inner = container.getBoundingClientRect();

  if (!inner.width || !inner.height || getComputedStyle(container).visibility !== "visible") {
    return new DOMRect();
  }

  // The container's border box includes its own padding, but not the root's gutters.
  const style = getComputedStyle(root);
  const scale = canvasScale(root);
  const left = (parseFloat(style.paddingLeft) || 0) * scale;
  const right = (parseFloat(style.paddingRight) || 0) * scale;
  const top = (parseFloat(style.paddingTop) || 0) * scale;
  const bottom = (parseFloat(style.paddingBottom) || 0) * scale;

  return new DOMRect(
    inner.left - left,
    inner.top - top,
    inner.width + left + right,
    inner.height + top + bottom,
  );
}

// Keep drag targets on the full row. Only the overlay follows the aligned container.
export function overlayRect(target: HTMLElement, observed: Element[]) {
  const roots = renderedBoxes(target);

  observed.push(...roots);

  const rect = bounds(roots, (root) => measureOverlayRoot(root, observed));
  const maxWidth = Number(target.dataset.overlayMaxWidth) * canvasScale(target);

  if (!rect || !(maxWidth > 0) || rect.width <= maxWidth) return rect;

  const alignment = target.dataset.overlayAlignment;
  const extra = rect.width - maxWidth;
  const offset = alignment === "right" ? extra : alignment === "center" ? extra / 2 : 0;

  return new DOMRect(rect.left + offset, rect.top, maxWidth, rect.height);
}

const selectionFrames = "[data-selected-frame], [data-selected-extra]";
const overlayShift = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/;

export function nudgeOverlays(root: HTMLElement, dx: number, dy: number) {
  if (!dx && !dy) return;

  for (const frame of root.querySelectorAll<HTMLElement>("[data-overlay-for]")) {
    if (frame.matches(selectionFrames)) continue;

    const match = overlayShift.exec(frame.style.transform);

    if (!match) continue;

    frame.style.transform = `translate(${Number(match[1]) - dx}px,${Number(match[2]) - dy}px)`;
  }
}

function scrollportOffset(target: EventTarget | null) {
  if (
    target instanceof Element &&
    target !== document.documentElement &&
    target !== document.body
  ) {
    return { key: target, x: target.scrollLeft, y: target.scrollTop };
  }

  return { key: window, x: window.scrollX, y: window.scrollY };
}

function collectNodeTargets(scope: string) {
  const targets = new Map<string, HTMLElement>();
  const selector = `[data-qubix-node-scope="${CSS.escape(scope)}"][data-qubix-node-id]`;

  document.querySelectorAll<HTMLElement>(selector).forEach((target) => {
    const id = target.dataset.qubixNodeId;

    if (id) targets.set(id, target);
  });

  return targets;
}

function embeddedUiEvent(event: Event) {
  return (
    event.target instanceof Element &&
    !!event.target.closest("[data-qubix-embedded-ui], [data-qubix-portals], [data-qubix-popover]")
  );
}

function mutationElement(record: MutationRecord) {
  return record.target instanceof Element ? record.target : record.target.parentElement;
}

function richTextMutation(record: MutationRecord) {
  return !!mutationElement(record)?.closest(
    "[contenteditable], .ProseMirror, [data-inline-source]",
  );
}

function overlayMutation(record: MutationRecord) {
  const element = mutationElement(record);

  if (record.attributeName === "data-overlay-for") return true;

  if (
    element?.closest(
      "[data-panel], [data-phone-sheet], [data-qubix-portals], [data-qubix-popover], [data-phone-spacer]",
    )
  ) {
    return false;
  }

  return record.type === "childList" || !element?.closest("[data-qubix-embedded-ui]");
}

function placeOverlay(frame: HTMLElement, rect: DOMRect | null, sharedField: boolean) {
  const visible =
    rect && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;

  frame.style.visibility = visible ? "visible" : "hidden";

  if (!rect || !visible) return;

  frame.style.transform = `translate(${rect.x}px,${rect.y}px)`;
  frame.style.width = rect.width + "px";
  frame.style.height = rect.height + "px";

  // Reserve a separate row for formatting controls and the name above the caret.
  const formattingSpace = sharedField ? 48 : 0;
  const toolbarSpace = 40 + formattingSpace + (sharedField ? 22 : 0);
  const above = rect.top >= toolbarSpace;
  const below = !above && rect.bottom + 40 + formattingSpace <= innerHeight;
  const beside = !above && !below && rect.left >= 320;
  const inset = Math.max(6, 6 - rect.top);
  const top = above ? -toolbarSpace : below ? rect.height + 3 + formattingSpace : inset;

  if (frame.hasAttribute("data-selected-frame")) {
    const width = beside
      ? Math.min(390, rect.left - 16)
      : Math.min(innerWidth - 16, Math.max(300, rect.width));
    const left = beside ? rect.left - 8 : Math.max(6, Math.min(rect.left, innerWidth - width - 8));

    frame.style.setProperty("--tools-shift", beside ? "-100%" : "0px");
    frame.style.setProperty("--tools-width", width + "px");
    frame.style.setProperty("--tools-top", top + "px");
    frame.style.setProperty("--tools-left", left - rect.left - 2 + "px");
  } else {
    const offset = frame.dataset.selected === "true" && !above && !below && !beside ? 41 : 0;

    frame.style.setProperty(
      "--badge-top",
      Math.max(0, Math.min(rect.height - 25, inset + offset)) + "px",
    );
  }
}

// A single observer and animation frame serve the selection and all visibility badges.
export function useOverlayPositions(scope: string, rootRef: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;

    if (!root) return;

    const hint = root.querySelector<HTMLElement>("[data-qubix-link-overlay]");

    let hoveredLink: Element | null = null;
    let request = 0;
    let idle = 0;
    let fullMeasure = true;
    let observed: Element[] = [];
    let targets: Map<string, HTMLElement> | undefined;

    const offsets = new Map<EventTarget, { x: number; y: number }>();
    const scrollIdle = 120;

    offsets.set(window, { x: window.scrollX, y: window.scrollY });

    const schedule = (onlySelected = false) => {
      if (!onlySelected) fullMeasure = true;

      if (!request) request = requestAnimationFrame(measure);
    };

    const onLinkHover = (event: PointerEvent) => {
      if (!hint || event.pointerType === "touch") return;

      const target = event.type === "pointerout" ? event.relatedTarget : event.target;
      const link =
        target instanceof Element && targetAt(target, scope)
          ? target.closest('a[href]:not([href=""], [href="#"], [data-ignore])')
          : null;

      if (hoveredLink === link) return;

      hoveredLink = link;
      schedule(true);
    };

    const syncScroll = (dx: number, dy: number) => {
      // Sticky targets and nested scrollers can move independently of the scroll delta.
      nudgeOverlays(root, dx, dy);
      schedule(true);

      if (idle) window.clearTimeout(idle);

      idle = window.setTimeout(() => {
        idle = 0;
        schedule();
      }, scrollIdle);
    };

    const finishScroll = (event: Event) => {
      if (embeddedUiEvent(event)) return;

      if (idle) {
        window.clearTimeout(idle);
        idle = 0;
      }

      schedule();
    };

    const onResize = () => schedule();
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);

    const measure = () => {
      request = 0;

      const onlySelected = !fullMeasure;

      fullMeasure = false;

      if (hint) positionLinkHint(hint, hoveredLink);

      const selectedFrame = root.querySelector<HTMLElement>("[data-selected-frame]");
      const frames = Array.from(
        root.querySelectorAll<HTMLElement>(onlySelected ? selectionFrames : "[data-overlay-for]"),
      );

      if (!frames.length) {
        if (onlySelected) return;

        resize?.disconnect();
        observed = [];
        targets = undefined;

        return;
      }

      const nodes = (targets ??= collectNodeTargets(scope));
      const selected = selectedFrame?.dataset.overlayFor;
      const canvas = document.querySelector(`[data-qubix-canvas="${CSS.escape(scope)}"]`);
      const boxes: Element[] = canvas ? [document.body, canvas] : [document.body];
      const positions = frames.map((frame) => {
        const target = nodes.get(frame.dataset.overlayFor!);
        const sharedField =
          selected === frame.dataset.overlayFor && !!target?.querySelector("[data-shared-field]");

        return { frame, sharedField, rect: target ? overlayRect(target, boxes) : null };
      });

      // Selection-only updates must keep watching the other badges.
      if (
        !onlySelected &&
        (boxes.length !== observed.length || boxes.some((el, i) => observed[i] !== el))
      ) {
        resize?.disconnect();
        boxes.forEach((el) => resize?.observe(el));
        observed = boxes;
      }

      for (const { frame, rect, sharedField } of positions) {
        frame.dataset.selected = String(
          frame.dataset.overlayFor === selected || frame.hasAttribute("data-selected-extra"),
        );
        frame.toggleAttribute("data-shared-field-active", sharedField);

        placeOverlay(frame, rect, sharedField);
      }
    };
    const mutation = new MutationObserver((records) => {
      const relevant = records.filter(overlayMutation);

      if (!relevant.length) return;

      if (relevant.every(richTextMutation)) {
        schedule(true);

        return;
      }

      targets = undefined;
      schedule();
    });

    mutation.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "style",
        "class",
        "hidden",
        "data-overlay-for",
        "data-layout",
        "data-overlay-max-width",
        "data-overlay-alignment",
      ],
    });

    const onScroll = (event: Event) => {
      if (embeddedUiEvent(event)) return;

      const next = scrollportOffset(event.target);
      const previous = offsets.get(next.key) ?? next;

      offsets.set(next.key, { x: next.x, y: next.y });
      syncScroll(next.x - previous.x, next.y - previous.y);
    };
    const viewport = window.visualViewport;

    let viewportOffset = { x: viewport?.offsetLeft ?? 0, y: viewport?.offsetTop ?? 0 };

    const onViewportScroll = () => {
      const next = { x: viewport?.offsetLeft ?? 0, y: viewport?.offsetTop ?? 0 };

      syncScroll(next.x - viewportOffset.x, next.y - viewportOffset.y);
      viewportOffset = next;
    };

    measure();
    window.addEventListener("pointerover", onLinkHover, true);
    window.addEventListener("pointerout", onLinkHover, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("scrollend", finishScroll, true);
    window.addEventListener("resize", onResize);
    viewport?.addEventListener("resize", onResize);
    viewport?.addEventListener("scroll", onViewportScroll);

    return () => {
      mutation.disconnect();
      resize?.disconnect();
      cancelAnimationFrame(request);
      window.clearTimeout(idle);
      window.removeEventListener("pointerover", onLinkHover, true);
      window.removeEventListener("pointerout", onLinkHover, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("scrollend", finishScroll, true);
      window.removeEventListener("resize", onResize);
      viewport?.removeEventListener("resize", onResize);
      viewport?.removeEventListener("scroll", onViewportScroll);
    };
  }, [scope, rootRef]);
}
