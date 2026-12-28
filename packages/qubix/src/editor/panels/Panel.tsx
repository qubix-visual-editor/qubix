import { t } from "@qubix-editor/locale";
import {
  AppWindow,
  Box,
  Keyboard,
  Layers,
  LayoutGrid,
  Minus,
  Plus,
  Variable,
  X,
} from "lucide-react";
import { Suspense, useState } from "react";

import { serializeCatalog } from "../../catalog/portable";
import { activeCanvas, ancestorChain } from "../../document/canvas";
import { editableSelectedIds } from "../core/selection/selection";
import { useEditorSession } from "../provider/editorSession";
import { useLazyPanel } from "../react/useLazyPanel";
import { ModalMark } from "../ui/ModalMark";

import { InspectorPath } from "./InspectorPath";
import { ShortcutsHelp } from "./ShortcutsHelp";
import { Toolbar } from "./Toolbar";
import { usePlacement } from "./usePlacement";

import styles from "./panel.module.css";

import type { JsonDraft } from "./JsonPanel";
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
  const [showStyles, onTab] = useState(false);
  const [draft, setDraft] = useState<JsonDraft>();

  const VariablesPanel = useLazyPanel(() => import("./VariablesPanel"));
  const JsonPanel = useLazyPanel(() => import("./JsonPanel"));
  const LayersPanel = useLazyPanel(() => import("../layers/LayersPanel"));
  const Catalog = useLazyPanel(() => import("../catalog/CatalogPanel"));
  const ModalsPanel = useLazyPanel(() => import("../modals/ModalsPanel"));
  const Properties = useLazyPanel(() => import("../inspector/PropertiesPanel"));
  const ModalSettings = useLazyPanel(() => import("../inspector/ModalSettings"));
  const { ref, style, handle } = usePlacement(options);
  const {
    environment,
    api,
    selected,
    selectedIds,
    selectBlock,
    selectFromEvent,
    tab: activeTab,
    collapsed,
    collapse,
    helpOpen,
    toggleHelp,
    closeHelp,
    notice,
    setNotice,
    revision,
  } = useEditorSession();
  const { block, duplicate, remove } = commands;
  const tab = drag.dragging ? "layers" : activeTab;
  const canvas = activeCanvas(environment.pageConfig, environment.openedModalId);
  const canEditSelection =
    editableSelectedIds(environment.pageConfig, selectedIds, selected).length > 0;

  function renderTab() {
    if (tab === "layers") {
      return (
        <LayersPanel
          environment={environment}
          selected={selected}
          selectedIds={selectedIds}
          hover={editing.hover}
          onHover={editing.onHover}
          start={drag.start}
          onSelect={selectFromEvent}
          rename={commands.rename}
          duplicate={duplicate}
          remove={remove}
        />
      );
    }

    if (tab === "components") {
      return (
        <Catalog
          environment={environment}
          start={drag.start}
          onInsert={commands.insert}
          onTemplate={commands.insertTemplate}
        />
      );
    }

    if (tab === "modals") {
      return (
        <ModalsPanel
          environment={environment}
          addModal={commands.addModal}
          removeModal={commands.removeModal}
          openModal={commands.openModalCanvas}
          openPage={commands.openPageCanvas}
        />
      );
    }

    if (tab === "variables") return <VariablesPanel key={revision} />;
    if (tab === "json") return <JsonPanel draft={draft} setDraft={setDraft} />;

    const { modalId } = canvas;

    if (modalId && !block) {
      return (
        <ModalSettings
          key={modalId}
          modalId={modalId}
          title={environment.pageConfig.modals[modalId]?.title ?? ""}
          onRename={(title) => commands.renameModal(modalId, title)}
        />
      );
    }

    if (block) {
      return (
        <>
          {selectedIds.length > 1 ? (
            <p className={styles.modalContext}>
              {t("embedded.selectedCount", { count: selectedIds.length })}
            </p>
          ) : null}
          {selectedIds.length > 1 && !canEditSelection ? (
            <p className={styles.muted}>{t("properties.mixedTypes")}</p>
          ) : (
            <>
              {selectedIds.length === 1 ? (
                <InspectorPath
                  chain={ancestorChain(environment.pageConfig, selected)}
                  environment={environment}
                  onSelect={selectBlock}
                />
              ) : null}
              <Properties
                key={[block.id, selectedIds.join(","), environment.mode, revision].join(":")}
                block={block}
                environment={environment}
                showStyles={showStyles}
                onTab={onTab}
                styleBlockTypes={options.styleBlockTypes}
                onPatch={commands.patch}
              />
            </>
          )}
        </>
      );
    }

    return <p className={styles.empty}>{modalId ? t("embedded.pickModal") : t("embedded.pick")}</p>;
  }

  return (
    <aside
      ref={ref}
      style={style}
      className={styles.panel}
      data-panel=""
      data-json={tab === "json" && !helpOpen ? "" : undefined}
      data-collapsed={collapsed && !drag.dragging}
    >
      <header {...handle} className={styles.header} data-movable={options.draggable !== false}>
        <nav className={styles.tabs} aria-label={t("embedded.edit")}>
          <button
            type="button"
            title={t("embedded.properties")}
            aria-label={t("embedded.properties")}
            aria-current={tab === "edit" ? true : undefined}
            onClick={() => api.openTab("edit")}
          >
            <Box />
            <span className={styles.propertiesLabel}>{t("embedded.properties")}</span>
          </button>
          <button
            type="button"
            title={t("embedded.layers")}
            aria-label={t("embedded.layers")}
            aria-current={tab === "layers" ? true : undefined}
            onClick={() => api.openTab("layers")}
          >
            <Layers />
          </button>
          <button
            type="button"
            title={t("embedded.components")}
            aria-label={t("embedded.components")}
            aria-current={tab === "components" ? true : undefined}
            onClick={() => api.openTab("components")}
          >
            <LayoutGrid />
          </button>
          <button
            type="button"
            title={t("embedded.modals")}
            aria-label={t("embedded.modals")}
            aria-current={tab === "modals" ? true : undefined}
            onClick={() => api.openTab("modals")}
          >
            <AppWindow />
          </button>
          <button
            type="button"
            title={t("variables.title")}
            aria-label={t("variables.title")}
            aria-current={tab === "variables" ? true : undefined}
            onClick={() => api.openTab("variables")}
          >
            <Variable />
          </button>
          <button
            type="button"
            className={styles.jsonTab}
            title={t("pageJson.title")}
            aria-current={tab === "json" ? true : undefined}
            onClick={() => api.openTab("json")}
          >
            JSON
          </button>
        </nav>
        <button
          type="button"
          title={t("sidebar.keyboardShortcuts")}
          aria-label={t("sidebar.keyboardShortcuts")}
          aria-pressed={helpOpen}
          onClick={() => toggleHelp()}
        >
          <Keyboard />
        </button>
        <button
          type="button"
          title={collapsed ? t("embedded.expand") : t("embedded.collapse")}
          onClick={() => collapse(!collapsed)}
        >
          {collapsed ? <Plus /> : <Minus />}
        </button>
        {onClose ? (
          <button
            type="button"
            title={t("embedded.close")}
            aria-label={t("embedded.close")}
            onClick={onClose}
          >
            <X />
          </button>
        ) : null}
      </header>

      {options.collaboration?.({
        getMetadata: () => serializeCatalog(environment.resolvedCatalog, environment.templates),
        validateRemote: api.core.validateConfig,
        setRepairing: api.setRepairing,
        getConfig: api.core.getConfig,
        applyRemote: api.applyRemote,
        attach: api.attach,
        loadRichText: api.loadRichText,
        selectedIds,
        overlay: overlay ?? null,
        notify: setNotice,
      })}

      <div className={styles.contents} inert={api.repairing}>
        <Toolbar />
        {notice ? (
          <div role="status" className={styles.notice}>
            {notice}
            <button type="button" title={t("embedded.close")} onClick={() => setNotice("")}>
              <X />
            </button>
          </div>
        ) : null}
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
          {helpOpen ? (
            <ShortcutsHelp onClose={closeHelp} />
          ) : (
            <Suspense fallback={t("embedded.loading")}>{renderTab()}</Suspense>
          )}
        </div>
      </div>
    </aside>
  );
}
