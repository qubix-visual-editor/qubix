import { useLayoutEffect, useRef, type RefObject } from "react";

import { findTarget, targetRect } from "../canvas/selection";
import { useEditorSession } from "../provider/editorSession";

type PanelRef = RefObject<HTMLElement | null> | null;

function useKeyboardInset(panel: PanelRef) {
  useLayoutEffect(() => {
    const el = panel?.current;
    if (!el) return;
    const viewport = window.visualViewport;
    const update = () => {
      const height = viewport?.height ?? innerHeight;
      el.style.setProperty("--available", height + "px");
      el.style.setProperty(
        "bottom",
        Math.max(0, innerHeight - height - (viewport?.offsetTop ?? 0)) + "px",
      );
    };
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      el.style.removeProperty("bottom");
      el.style.removeProperty("--available");
    };
  }, [panel]);
}

// Run in the component that owns the panel ref, after React attaches it.
export function usePhoneViewport(panel: PanelRef) {
  useKeyboardInset(panel);
  const {
    selected,
    environment: { scope },
    collapsed,
    tab,
    helpOpen,
  } = useEditorSession();
  const spacer = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = panel?.current;
    if (!el) return;
    if (collapsed) el.style.removeProperty("--sheet");
    const reveal = () => {
      spacer.current?.style.setProperty("height", el.offsetHeight + "px");
      const target = selected && findTarget(scope, selected);
      if (!target || (!collapsed && (tab !== "edit" || helpOpen))) return;
      const rect = targetRect(target);
      const bottom = el.getBoundingClientRect().top - 10;
      if (!rect || bottom < 80) return;
      if (rect.bottom > bottom && (rect.top > 8 || rect.height < bottom - 8)) {
        const delta = Math.min(rect.top - 8, rect.bottom - bottom);
        window.scrollBy(0, delta);
      }
    };
    const viewport = window.visualViewport;
    const keepCaretVisible = () => {
      const active = document.activeElement;
      if (
        !active ||
        !active.closest("[contenteditable]") ||
        !active.closest("[data-qubix-node-scope]")
      )
        return;
      const selection = window.getSelection();
      if (!selection?.rangeCount) return;
      const rect = selection.getRangeAt(0).getBoundingClientRect();
      const top = (viewport?.offsetTop ?? 0) + 60;
      const bottom = el.getBoundingClientRect().top - 12;
      if (rect.bottom > bottom) window.scrollBy(0, rect.bottom - bottom);
      else if (rect.top < top && rect.height) window.scrollBy(0, rect.top - top);
    };
    viewport?.addEventListener("resize", keepCaretVisible);
    document.addEventListener("selectionchange", keepCaretVisible);
    const observer = new ResizeObserver(reveal);
    observer.observe(el);
    return () => {
      observer.disconnect();
      viewport?.removeEventListener("resize", keepCaretVisible);
      document.removeEventListener("selectionchange", keepCaretVisible);
    };
  }, [panel, scope, selected, collapsed, tab, helpOpen]);
  return spacer;
}
