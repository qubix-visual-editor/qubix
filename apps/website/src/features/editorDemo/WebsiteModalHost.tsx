import type { RenderModalParams } from "@qubix-editor/editor/runtime";
import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import type { WebsiteAppQubixNode } from "./types";
import "./websiteModal.css";

export function WebsiteModalHost({
  isOpen,
  modalId,
  modals,
  content,
  onClose,
}: RenderModalParams<WebsiteAppQubixNode>) {
  const titleId = useId();
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previous = document.activeElement;

    closeButton.current?.focus({ preventScroll: true });

    return () => {
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, [isOpen, modalId]);

  useEffect(() => {
    if (!isOpen) return;

    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) onClose();
    }

    window.addEventListener("keydown", escape);

    return () => window.removeEventListener("keydown", escape);
  }, [isOpen, onClose]);

  if (!isOpen || !modalId) return null;

  const modal = modals[modalId];

  return (
    <div
      className="website-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="website-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={{ width: modal?.width ?? 600 }}
      >
        <header>
          <h2 id={titleId}>{modal?.title || modalId}</h2>
          <button ref={closeButton} type="button" onClick={onClose} aria-label="Close dialog">
            <X size={19} />
          </button>
        </header>
        <div className="website-modal-body">{content}</div>
      </div>
    </div>
  );
}
