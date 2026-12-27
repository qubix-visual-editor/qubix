import { X } from "lucide-react";
import { useEffect, useId, type RefObject } from "react";

import "./editorTour.css";

type EditorTourProps = {
  container: RefObject<HTMLElement | null>;
  onDismiss: () => void;
};

function useLauncherHint({ container, onDismiss }: EditorTourProps) {
  const hintId = useId();

  useEffect(() => {
    const launcher = container.current?.querySelector<HTMLButtonElement>("[data-qubix-launcher]");

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onDismiss();
    }

    launcher?.setAttribute("aria-describedby", hintId);
    launcher?.focus({ preventScroll: true });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      launcher?.removeAttribute("aria-describedby");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [container, hintId, onDismiss]);

  return hintId;
}

export function EditorTour({ container, onDismiss }: EditorTourProps) {
  const hintId = useLauncherHint({ container, onDismiss });

  return (
    <>
      <div className="tour-shade" onClick={onDismiss} />

      <aside className="tour-panel" role="dialog" aria-label="Try Qubix">
        <button type="button" aria-label="Dismiss tip" onClick={onDismiss}>
          <X size={18} />
        </button>

        <strong>Try Qubix here</strong>
        <p id={hintId}>
          Click the pencil to edit this page. Your changes disappear when you close the editor.
        </p>
      </aside>
    </>
  );
}
