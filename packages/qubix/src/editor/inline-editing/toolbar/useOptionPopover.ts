import { useCallback, useEffect, useId, useRef, useState, type RefObject } from "react";

type Panel = "heading" | "color" | "link";

export function useToolbarPopovers(
  toolbar: RefObject<HTMLElement | null>,
  restoreFocus: () => void,
) {
  const [active, setActive] = useState<Panel | null>(null);
  const id = useId();
  const close = useCallback(
    (restore = true) => {
      setActive(null);

      if (restore) restoreFocus();
    },
    [restoreFocus],
  );

  useEffect(() => {
    const element = toolbar.current;

    if (!active || !element) return;

    function outside(event: PointerEvent) {
      const target = event.target;

      if (!(target instanceof Element) || element?.contains(target)) return;

      if (
        active === "link" &&
        target.closest("[data-rich-text-link-overlay], [role=listbox], [role=option]")
      )
        return;

      close(false);
    }

    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;

      event.preventDefault();
      event.stopPropagation();
      close();
    }

    document.addEventListener("pointerdown", outside);
    element.addEventListener("keydown", escape);

    return () => {
      document.removeEventListener("pointerdown", outside);
      element.removeEventListener("keydown", escape);
    };
  }, [active, close, toolbar]);

  return (name: Panel) => ({
    panelId: id + "-" + name,
    isOpen: active === name,
    close,
    toggle: () => (active === name ? close() : setActive(name)),
  });
}

export type ToolbarPopover = {
  panelId: string;
  isOpen: boolean;
  close: (restore?: boolean) => void;
  toggle: () => void;
};

export function useOptionPopover(activeOptionIndex: number, count: number, isOpen: boolean) {
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function registerOption(index: number, element: HTMLButtonElement | null) {
    optionRefs.current[index] = element;
  }

  const focusOption = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, count - 1));

      optionRefs.current[clamped]?.focus();
    },
    [count],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const option = optionRefs.current[Math.max(activeOptionIndex, 0)];

    // Moving focus out of the editor dismisses the phone keyboard.
    if (
      option?.closest("[data-phone-toolbar]") &&
      document.activeElement?.closest("[contenteditable]")
    ) {
      return;
    }

    option?.focus();
  }, [activeOptionIndex, isOpen]);

  return { registerOption, focusOption };
}
