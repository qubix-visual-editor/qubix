import { useLayoutEffect, useRef, type RefObject } from "react";

import { findTarget, targetRect } from "../canvas/selection";
import { useEditorSession } from "../provider/editorSession";

type PanelRef = RefObject<HTMLElement | null> | null;

type ViewportBox = {
  height: number;
  offsetTop: number;
  inset: number;
};

type RevealState = {
  panel: HTMLElement;
  spacer: HTMLDivElement | null;
  selected: string | undefined;
  scope: string;
  collapsed: boolean;
  tab: string;
  helpOpen: boolean;
  scroll: boolean;
};

// URL-bar show/hide is usually under this; the keyboard is much taller.
const keyboardInset = 120;

export const sheetDragAttribute = "data-sheet-drag";

const phoneChromeProperty = "--phone-chrome";

function readViewport(): ViewportBox {
  const viewport = window.visualViewport;
  const height = viewport?.height ?? innerHeight;
  const offsetTop = viewport?.offsetTop ?? 0;

  return {
    height,
    offsetTop,
    inset: Math.max(0, innerHeight - height - offsetTop),
  };
}

function keyboardOpen({ height, inset }: ViewportBox) {
  return inset >= keyboardInset || innerHeight - height >= keyboardInset;
}

function phoneRoot(panel: HTMLElement) {
  return panel.closest<HTMLElement>("[data-qubix-embedded-ui]");
}

function publishPhoneChrome(panel: HTMLElement) {
  const root = phoneRoot(panel);

  if (!root) return;

  const chrome = Math.max(0, innerHeight - panel.getBoundingClientRect().top);

  root.style.setProperty(phoneChromeProperty, `${chrome}px`);
}

function useKeyboardInset(panel: PanelRef) {
  useLayoutEffect(() => {
    const el = panel?.current;

    if (!el) return;

    const viewport = window.visualViewport;
    let lastHeight = -1;
    let lastOffset = -1;

    const apply = () => {
      const next = readViewport();

      if (next.height === lastHeight && next.offsetTop === lastOffset) return;

      lastHeight = next.height;
      lastOffset = next.offsetTop;
      el.style.setProperty("--available", `${next.height}px`);
      el.style.setProperty("bottom", `${next.inset}px`);
      publishPhoneChrome(el);
    };

    const onScroll = () => {
      // Page scroll and the iOS URL bar also fire visualViewport scroll.
      if (!keyboardOpen(readViewport())) return;

      apply();
    };

    apply();
    viewport?.addEventListener("resize", apply);
    viewport?.addEventListener("scroll", onScroll);
    window.addEventListener("resize", apply);

    return () => {
      viewport?.removeEventListener("resize", apply);
      viewport?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", apply);
      el.style.removeProperty("bottom");
      el.style.removeProperty("--available");
      phoneRoot(el)?.style.removeProperty(phoneChromeProperty);
    };
  }, [panel]);
}

function revealSelectedBlock({
  panel,
  spacer,
  selected,
  scope,
  collapsed,
  tab,
  helpOpen,
  scroll,
}: RevealState) {
  publishPhoneChrome(panel);

  if (panel.hasAttribute(sheetDragAttribute)) return;

  spacer?.style.setProperty("height", `${panel.offsetHeight}px`);

  if (!scroll || !selected || (!collapsed && (tab !== "edit" || helpOpen))) return;

  const target = findTarget(scope, selected);
  if (!target) return;

  const rect = targetRect(target);
  const bottom = panel.getBoundingClientRect().top - 10;

  if (!rect || bottom < 80) return;

  if (rect.bottom > bottom && (rect.top > 8 || rect.height < bottom - 8)) {
    window.scrollBy(0, Math.min(rect.top - 8, rect.bottom - bottom));
  }
}

function keepCaretVisible(panel: HTMLElement, viewport: VisualViewport | null) {
  const active = document.activeElement;

  if (!active?.closest("[contenteditable]") || !active.closest("[data-qubix-node-scope]")) {
    return;
  }

  const selection = window.getSelection();

  if (!selection?.rangeCount) return;

  const rect = selection.getRangeAt(0).getBoundingClientRect();
  const top = (viewport?.offsetTop ?? 0) + 60;
  const toolbar = document.querySelector("[data-phone-toolbar]");
  const chromeTop = Math.min(
    panel.getBoundingClientRect().top,
    toolbar?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY,
  );
  const bottom = chromeTop - 12;

  if (rect.bottom > bottom) {
    window.scrollBy(0, rect.bottom - bottom);
    return;
  }

  if (rect.top < top && rect.height) {
    window.scrollBy(0, rect.top - top);
  }
}

function usePhoneSheet(panel: PanelRef, spacer: RefObject<HTMLDivElement | null>) {
  const {
    selected,
    environment: { scope },
    collapsed,
    tab,
    helpOpen,
    canvasReveal,
  } = useEditorSession();
  const revealed = useRef(0);

  useLayoutEffect(() => {
    const el = panel?.current;

    if (!el) return;

    if (collapsed) el.style.removeProperty("--sheet");

    const reveal = () => {
      const scroll = canvasReveal !== revealed.current;

      if (scroll) revealed.current = canvasReveal;

      revealSelectedBlock({
        panel: el,
        spacer: spacer.current,
        selected,
        scope,
        collapsed,
        tab,
        helpOpen,
        scroll,
      });
    };
    const viewport = window.visualViewport;
    const onCaret = () => keepCaretVisible(el, viewport);
    const observer = new ResizeObserver(reveal);

    viewport?.addEventListener("resize", onCaret);
    document.addEventListener("selectionchange", onCaret);
    el.addEventListener("sheetdragend", reveal);
    observer.observe(el);

    return () => {
      observer.disconnect();
      el.removeEventListener("sheetdragend", reveal);
      viewport?.removeEventListener("resize", onCaret);
      document.removeEventListener("selectionchange", onCaret);
    };
  }, [panel, spacer, scope, selected, collapsed, tab, helpOpen, canvasReveal]);
}

// Run in the component that owns the panel ref, after React attaches it.
export function usePhoneViewport(panel: PanelRef) {
  const spacer = useRef<HTMLDivElement>(null);

  useKeyboardInset(panel);
  usePhoneSheet(panel, spacer);

  return spacer;
}
