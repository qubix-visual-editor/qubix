import { useLayoutEffect, useRef, type RefObject } from "react";

import { findTarget, targetRect } from "../canvas/selection";
import { useEditorSession } from "../provider/editorSession";

type PanelRef = RefObject<HTMLElement | null> | null;

type ViewportBox = {
  height: number;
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
const caretMargin = 12;

function readViewport(): ViewportBox {
  const viewport = window.visualViewport;
  const height = viewport?.height ?? innerHeight;
  const offsetTop = viewport?.offsetTop ?? 0;

  return {
    height,
    inset: Math.max(0, innerHeight - height - offsetTop),
  };
}

function keyboardOpen({ height, inset }: ViewportBox) {
  return inset >= keyboardInset || innerHeight - height >= keyboardInset;
}

function clearKeyboard(panel: HTMLElement) {
  panel.removeAttribute("data-keyboard");
  panel.style.removeProperty("bottom");
  panel.style.removeProperty("--available");
}

function syncKeyboard(panel: HTMLElement) {
  const box = readViewport();

  if (!keyboardOpen(box)) {
    if (!panel.hasAttribute("data-keyboard")) return false;

    clearKeyboard(panel);

    return true;
  }

  const height = `${box.height}px`;
  const bottom = `${box.inset}px`;

  if (panel.style.bottom === bottom && panel.style.getPropertyValue("--available") === height) {
    return false;
  }

  panel.setAttribute("data-keyboard", "");
  panel.style.setProperty("--available", height);
  panel.style.bottom = bottom;

  return true;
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
  const sheet = panel.querySelector<HTMLElement>("[data-phone-sheet]");

  if (sheet?.hasAttribute("data-moving")) return;

  // Safari can update innerHeight and fixed element coordinates in different frames.
  const dockOnly = !sheet && !panel.hasAttribute("data-keyboard");
  const { top, height } = (sheet ?? panel).getBoundingClientRect();
  const visible = dockOnly ? height : Math.max(0, innerHeight - top);
  const reserve = visible + (panel.querySelector("[data-phone-toolbar]") ? caretMargin : 0);

  if (spacer && spacer.style.height !== `${reserve}px`) spacer.style.height = `${reserve}px`;

  if (!scroll || !selected || (!collapsed && (tab !== "edit" || helpOpen))) return;

  const target = findTarget(scope, selected);

  if (!target) return;

  const rect = targetRect(target);
  const bottom = top - 10;

  if (!rect || bottom < 80) return;

  if (rect.bottom > bottom && (rect.top > 8 || rect.height < bottom - 8)) {
    window.scrollBy(0, Math.min(rect.top - 8, rect.bottom - bottom));
  }
}

function keepCaretVisible(panel: HTMLElement) {
  const active = document.activeElement;

  if (!active?.closest("[contenteditable]") || !active.closest("[data-qubix-node-scope]")) {
    return;
  }

  const selection = window.getSelection();

  if (!selection?.rangeCount || !selection.isCollapsed || !active.contains(selection.anchorNode))
    return;

  const rect = selection.getRangeAt(0).getBoundingClientRect();

  if (!rect.height) return;

  const top = (window.visualViewport?.offsetTop ?? 0) + 8;
  const bottom =
    (panel.querySelector("[data-phone-sheet]") ?? panel).getBoundingClientRect().top - caretMargin;

  if (bottom <= top) return;

  if (rect.bottom > bottom) {
    window.scrollBy(0, rect.bottom - bottom);

    return;
  }

  if (rect.top < top) {
    window.scrollBy(0, rect.top - top);
  }
}

export function usePhoneViewport(panel: PanelRef) {
  const spacer = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = panel?.current;

    if (!el) return;

    return () => clearKeyboard(el);
  }, [panel]);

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
    const sheet = el.querySelector("[data-phone-sheet]");

    const onCaret = () => {
      if (!sheet?.hasAttribute("data-moving")) keepCaretVisible(el);
    };

    const onViewport = () => {
      if (syncKeyboard(el)) reveal();

      onCaret();
    };

    const onViewportScroll = () => {
      if (el.hasAttribute("data-keyboard")) onViewport();
      else onCaret();
    };

    // The spacer changes document height. Write it outside ResizeObserver delivery.
    let pending: number | undefined;

    const observer = new ResizeObserver(() => {
      if (pending !== undefined || sheet?.hasAttribute("data-moving")) return;

      pending = requestAnimationFrame(() => {
        pending = undefined;
        reveal();
        onCaret();
      });
    });

    syncKeyboard(el);
    reveal();
    observer.observe(el);

    if (sheet) observer.observe(sheet);

    viewport?.addEventListener("resize", onViewport);
    viewport?.addEventListener("scroll", onViewportScroll);
    window.addEventListener("resize", onViewport);
    document.addEventListener("selectionchange", onCaret);

    return () => {
      observer.disconnect();

      if (pending !== undefined) cancelAnimationFrame(pending);

      viewport?.removeEventListener("resize", onViewport);
      viewport?.removeEventListener("scroll", onViewportScroll);
      window.removeEventListener("resize", onViewport);
      document.removeEventListener("selectionchange", onCaret);
    };
  }, [panel, scope, selected, collapsed, tab, helpOpen, canvasReveal]);

  return spacer;
}
