import { t } from "@qubix-editor/locale";
import { X } from "lucide-react";
import { useState } from "react";

import { serializeCatalog } from "../../catalog/portable";
import { useEditorSession } from "../provider/editorSession";

import { DesktopHeader } from "./DesktopHeader";
import { PanelContent } from "./PanelContent";
import { PhonePanel } from "./PhonePanel";
import { Toolbar } from "./Toolbar";
import { usePanelTabs } from "./usePanelTabs";
import { usePhoneViewport } from "./usePhoneViewport";
import { usePlacement } from "./usePlacement";

import styles from "./panel.module.css";

import type { SessionPresence } from "../collaboration";
import type { Commands } from "../commands/createCommands";
import type { useDrag } from "../dnd/useDrag";
import type { useCanvasEditing } from "../inline-editing/useCanvasEditing";
import type { UseEditorOptions } from "../types";

type Props = {
  commands: Commands;
  options: UseEditorOptions;
  overlay?: HTMLElement | null;
  onClose?: () => void;
  drag: ReturnType<typeof useDrag>;
  editing: ReturnType<typeof useCanvasEditing>;
};

export function Panel({ commands, options, onClose, drag, editing, overlay }: Props) {
  const [presence, setPresence] = useState<SessionPresence>();
  const [team, setTeam] = useState(false);
  const tabs = usePanelTabs();
  const {
    environment,
    api,
    phone,
    selectedIds,
    tab: activeTab,
    collapsed,
    helpOpen,
    notice,
    setNotice,
  } = useEditorSession();
  const { ref, style, handle } = usePlacement(options, phone);
  const spacer = usePhoneViewport(phone ? ref : null);
  const tab = drag.dragging ? "layers" : activeTab;
  const isCollapsed = collapsed && !drag.dragging && !(phone && api.repairing);

  const message = notice ? (
    <div role="status" className={styles.notice}>
      {notice}
      <button type="button" title={t("embedded.close")} onClick={() => setNotice("")}>
        <X />
      </button>
    </div>
  ) : null;
  const content = (
    <PanelContent
      tab={tab}
      tabs={tabs}
      commands={commands}
      start={drag.start}
      editing={editing}
      styleBlockTypes={options.styleBlockTypes}
    >
      {!phone && <Toolbar />}
      {!phone && message}
    </PanelContent>
  );

  const collaboration = options.collaboration?.({
    getMetadata: () => serializeCatalog(environment.resolvedCatalog, environment.templates),
    validateRemote: api.core.validateConfig,
    setRepairing: api.setRepairing,
    setPresence: phone ? setPresence : undefined,
    getConfig: api.core.getConfig,
    applyRemote: api.applyRemote,
    attach: api.attach,
    loadRichText: api.loadRichText,
    selectedIds,
    overlay: overlay ?? null,
    notify: setNotice,
  });

  return (
    <aside
      ref={ref}
      style={phone ? undefined : style}
      data-phone={phone ? "" : undefined}
      className={styles.panel}
      data-catalog={phone && tab === "components" && !helpOpen ? "" : undefined}
      data-panel=""
      data-json={tab === "json" && !helpOpen ? "" : undefined}
      data-collapsed={isCollapsed}
    >
      {phone ? (
        <PhonePanel
          spacer={spacer}
          open={!isCollapsed}
          presence={presence}
          team={team}
          setTeam={setTeam}
          collaboration={collaboration}
          onClose={onClose}
        >
          {message}
          {content}
        </PhonePanel>
      ) : (
        <>
          <DesktopHeader
            handle={handle}
            movable={options.draggable !== false}
            tab={tab}
            onClose={onClose}
          />
          {collaboration}
          {content}
        </>
      )}
    </aside>
  );
}
