import { useEffect } from "react";
import type { RenderModalParams } from "@qubix-editor/editor/editor";

import type { AppQubixNode } from "./features/customBlocks";

import styles from "./SandboxModalHost.module.scss";

export function SandboxModalHost({
  isOpen,
  modalId,
  onClose,
  content,
  modals,
}: RenderModalParams<AppQubixNode>) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const modal = modalId ? modals[modalId] : undefined;
  const title = modal?.title ?? modalId ?? "Modal";
  const width = modal?.width ?? 600;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sandbox-modal-title"
        style={{ width: `min(100% - 2rem, ${width}px)` }}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <h2 id="sandbox-modal-title" className={styles.title}>
            {title}
          </h2>
          <button className={styles.close} type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className={styles.body}>{content}</div>
      </div>
    </div>
  );
}
