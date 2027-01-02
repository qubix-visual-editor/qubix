import { Suspense, useRef, useState } from "react";
import { UNSAFE_PortalProvider as PortalProvider } from "react-aria";
import { createPortal } from "react-dom";

import { Frame } from "./canvas/Frame";
import { useOverlayPositions } from "./canvas/selection";
import { useEditorBackdrop } from "./canvas/useEditorBackdrop";
import { useReveal } from "./canvas/useReveal";
import { VisibilityOverlays } from "./canvas/VisibilityOverlays";
import { createCommands } from "./commands/createCommands";
import { useDrag } from "./dnd/useDrag";
import { useEditorHotkeys } from "./hotkeys/useEditorHotkeys";
import { useCanvasEditing } from "./inline-editing/useCanvasEditing";
import { Panel } from "./panels/Panel";
import { useEditorSession } from "./provider/editorSession";
import { useLazyPanel } from "./react/useLazyPanel";

import "./overlayTokens.css";
import "./linkTypeIndicators.css";
import styles from "./editor.module.css";

import type { UseEditorOptions } from "./types";

type Props = {
  options: UseEditorOptions;
  onClose?: () => void;
};

export default function EmbeddedEditor({ options, onClose }: Props) {
  const session = useEditorSession();
  const RichTextField = useLazyPanel(() => import("./inline-editing/RichTextField"));
  const commands = createCommands(session);
  const editing = useCanvasEditing(session);
  const drag = useDrag(session);
  const repairing = session.api.repairing;
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const portals = useRef<HTMLDivElement>(null);
  const overlays = useRef<HTMLDivElement>(null);

  useEditorHotkeys(session, commands, drag);
  useEditorBackdrop(session.environment.scope);
  useOverlayPositions(session.environment.scope, overlays);
  useReveal(session);

  if (typeof document === "undefined") return null;

  const editor = (
    <div
      data-qubix-embedded-ui={session.environment.scope}
      data-phone-ui={session.phone ? "" : undefined}
      className={styles.root}
      onBlurCapture={session.finish}
    >
      <div ref={overlays} className={styles.overlays} data-dragging={drag.dragging}>
        {options.collaboration && <div ref={setOverlay} />}
        <VisibilityOverlays environment={session.environment} />

        {!repairing &&
          !session.phone &&
          editing.hover &&
          editing.hover !== session.selected &&
          !session.selectedIds.includes(editing.hover) && (
            <div className={styles.hoverFrame} data-overlay-for={editing.hover} />
          )}
        {!repairing &&
          session.selectedIds
            .filter((id) => id !== session.selected)
            .map((id) => (
              <div key={id} className={styles.frame} data-overlay-for={id} data-selected-extra="" />
            ))}
        {!repairing && !(session.phone && editing.rich) && (
          <Frame
            phone={session.phone}
            environment={session.environment}
            commands={commands}
            start={drag.start}
            selectBlock={session.selectBlock}
          />
        )}
        <div data-qubix-link-overlay="" aria-hidden="true" />
      </div>

      <Panel {...{ commands, editing, drag, options, onClose, overlay }} />

      {!repairing && editing.rich && commands.block?.type === "richText" ? (
        <Suspense fallback={null}>
          <RichTextField
            key={commands.block.id}
            collaboration={session.api.richText(commands.block.id)}
            edit={editing.rich}
            hasSelectionFrame={!session.phone}
            value={String((commands.block.props as { content?: unknown }).content ?? "")}
            presets={session.environment.colorPresets}
            environment={session.environment}
            onChange={(content) => commands.patch({ props: { content } })}
            onExit={editing.closeRich}
          />
        </Suspense>
      ) : null}

      {!repairing && drag.overlay}
    </div>
  );

  // Keep the entire overlay (including focus guards) outside the positioned editor root.
  return createPortal(
    <PortalProvider getContainer={() => portals.current}>
      <div
        ref={portals}
        data-qubix-portals={session.environment.scope}
        style={{ display: "contents" }}
      />
      {editor}
    </PortalProvider>,
    document.body,
  );
}
