import { launcherText } from "@qubix-editor/locale";
import { Pencil } from "lucide-react";
import { Component, Suspense, useState, type ComponentType, type ReactNode } from "react";

import type { UseEditorOptions } from "../editor/types";
import type { QubixNode } from "../validation";
import type { QubixEditorProps } from "./createQubix";

class OverlayBoundary extends Component<{ children: ReactNode; onFailure: () => void }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Launcher({
  placement,
  loading,
  retry,
  onClick,
}: {
  placement?: UseEditorOptions["placement"];
  loading?: boolean;
  retry?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-qubix-launcher=""
      disabled={loading}
      onClick={onClick}
      style={{
        position: "fixed",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        top: 16,
        [placement === "top-left" ? "left" : "right"]: 16,
        zIndex: 2147483000,
        background: "#f9f9f8",
        color: "#2d2d2b",
        border: "1px solid #e5e5e3",
        outlineColor: "#454543",
        borderRadius: 12,
        padding: "10px 15px",
        cursor: loading ? "progress" : "pointer",
        font: "600 14px system-ui",
        boxShadow: "0 16px 46px #2d2d2b14, 0 2px 6px #2d2d2b0f",
      }}
    >
      {loading ? (
        launcherText("embedded.loading")
      ) : retry ? (
        launcherText("embedded.retry")
      ) : (
        <>
          <Pencil size={16} aria-hidden="true" />
          {launcherText("embedded.openEditor")}
        </>
      )}
    </button>
  );
}

// Mount once on demand. Closing releases the overlay and keeps its history.
export function EditorMount<Node extends QubixNode>({
  View,
  active,
  options,
  change,
  onFailure,
}: {
  View: ComponentType<QubixEditorProps<Node>>;
  active: boolean;
  options: QubixEditorProps<Node>;
  change?: (active: boolean) => void;
  onFailure: () => void;
}) {
  const [started, setStarted] = useState(active);

  if (active && !started) setStarted(true);

  const launcher =
    !active && change ? (
      <Launcher placement={options.placement} onClick={() => change(true)} />
    ) : null;

  if (!started) return launcher;

  return (
    <>
      {launcher}
      <OverlayBoundary onFailure={onFailure}>
        <Suspense
          fallback={
            active ? <Launcher placement={options.placement} loading onClick={() => {}} /> : null
          }
        >
          <View {...options} active={active} onActiveChange={active ? change : undefined} />
        </Suspense>
      </OverlayBoundary>
    </>
  );
}
