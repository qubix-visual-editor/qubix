import { ComboBox, Input, type ComboBoxPopoverProps } from "@heroui/react";
import { useContext, useEffect, useRef, type RefObject } from "react";
import { ComboBoxStateContext } from "react-aria-components/ComboBox";

import { DisplayContext } from "../provider/context";

export function PresetInput({ placeholder }: { placeholder?: string }) {
  const state = useContext(ComboBoxStateContext);

  return (
    <Input
      placeholder={placeholder}
      variant="secondary"
      onClick={() => {
        // Selecting an option keeps focus, so another tap won't fire onFocus.
        if (state && !state.isOpen) state.open(null, "manual");
      }}
    />
  );
}

type Props = Pick<ComboBoxPopoverProps, "children" | "placement"> & {
  controlRef: RefObject<HTMLDivElement | null>;
};

export function PresetPopover({ controlRef, children, placement }: Props) {
  const scope = useContext(DisplayContext)?.scope;
  const state = useContext(ComboBoxStateContext);
  const popover = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const control = controlRef.current;

    if (!state?.isOpen || !control) return;

    // On touch screens a tap on the layout may not move focus away from the input.
    const outside = (event: PointerEvent) => {
      const path = event.composedPath();

      if (path.includes(control) || (popover.current && path.includes(popover.current))) return;

      const active = control.ownerDocument.activeElement;

      if (active instanceof HTMLInputElement && control.contains(active)) active.blur();
      else state.close();
    };
    const doc = control.ownerDocument;

    doc.addEventListener("pointerdown", outside, true);

    return () => doc.removeEventListener("pointerdown", outside, true);
  }, [controlRef, state]);

  return (
    <ComboBox.Popover ref={popover} data-qubix-popover={scope} placement={placement}>
      {children}
    </ComboBox.Popover>
  );
}
