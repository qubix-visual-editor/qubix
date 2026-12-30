import { t } from "@qubix-editor/locale";
import { Suspense, type ReactNode } from "react";

import { activeCanvas } from "../../document/canvas";
import { editorCommit, editorVersion } from "../buildInfo";
import { useEditorSession } from "../provider/editorSession";
import { ModalMark } from "../ui/ModalMark";

import { InspectorTab } from "./InspectorTab";
import { PanelLoader } from "./PanelLoader";
import { ShortcutsHelp } from "./ShortcutsHelp";

import styles from "./panel.module.css";

import type { PanelTabs } from "./usePanelTabs";
import type { Commands } from "../commands/createCommands";
import type { StartDrag } from "../dnd/useDrag";
import type { useCanvasEditing } from "../inline-editing/useCanvasEditing";
import type { EditorTab, UseEditorOptions } from "../types";

type Props = {
  tab: EditorTab;
  tabs: PanelTabs;
  commands: Commands;
  start: StartDrag;
  editing: ReturnType<typeof useCanvasEditing>;
  styleBlockTypes: UseEditorOptions["styleBlockTypes"];
  children: ReactNode;
};

export function PanelContent({
  tab,
  tabs,
  commands,
  start,
  editing,
  styleBlockTypes,
  children,
}: Props) {
  const {
    environment,
    api,
    phone,
    selected,
    selectedIds,
    selectFromEvent,
    collapsed,
    helpOpen,
    closeHelp,
    revision,
  } = useEditorSession();
  const canvas = activeCanvas(environment.pageConfig, environment.openedModalId);

  function renderTab() {
    if (phone && (collapsed || helpOpen)) return null;

    if (helpOpen) return <ShortcutsHelp onClose={closeHelp} />;

    if (tab === "layers") {
      return (
        <tabs.LayersPanel
          toggleVisibility={commands.toggleVisibility}
          group={commands.group}
          ungroup={commands.ungroup}
          environment={environment}
          selected={selected}
          selectedIds={selectedIds}
          hover={editing.hover}
          onHover={editing.onHover}
          start={start}
          onSelect={selectFromEvent}
          rename={commands.rename}
          duplicate={commands.duplicate}
          remove={commands.remove}
        />
      );
    }

    if (tab === "components") {
      if (phone) {
        return (
          <tabs.PhoneCatalog
            key={JSON.stringify([selected, canvas.modalId])}
            onTemplate={commands.insertTemplate}
          />
        );
      }

      return (
        <tabs.Catalog
          environment={environment}
          start={start}
          onInsert={commands.insert}
          onTemplate={commands.insertTemplate}
        />
      );
    }

    if (tab === "modals") {
      return (
        <tabs.ModalsPanel
          environment={environment}
          addModal={commands.addModal}
          removeModal={commands.removeModal}
          openModal={commands.openModalCanvas}
          openPage={commands.openPageCanvas}
        />
      );
    }

    if (tab === "variables") return <tabs.VariablesPanel key={revision} />;

    if (tab === "json") return <tabs.JsonPanel draft={tabs.draft} setDraft={tabs.setDraft} />;

    return (
      <InspectorTab
        commands={commands}
        modalId={canvas.modalId}
        setRich={editing.setRich}
        styleBlockTypes={styleBlockTypes}
        {...tabs.inspector}
      />
    );
  }

  return (
    <div
      className={styles.contents}
      hidden={phone && (helpOpen || api.repairing)}
      inert={api.repairing}
    >
      {children}
      {canvas.modalId && canvas.title ? (
        <button
          type="button"
          className={styles.modalContext}
          title={t("properties.modalSettingsAria")}
          onClick={commands.openModalSettings}
        >
          <ModalMark title={canvas.title} />
        </button>
      ) : null}
      <div
        className={styles.body}
        data-layer-scroll={!helpOpen && tab === "layers" ? "" : undefined}
        key={helpOpen ? "help" : tab}
      >
        <Suspense fallback={<PanelLoader />}>{renderTab()}</Suspense>
      </div>
      {tab === "edit" && !helpOpen ? (
        <p className={styles.build}>
          {editorVersion} · {editorCommit}
        </p>
      ) : null}
    </div>
  );
}
