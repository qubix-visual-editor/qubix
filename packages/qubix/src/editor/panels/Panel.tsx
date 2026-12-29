import { t } from "@qubix-editor/locale";
import { X } from "lucide-react";
import { Suspense, useState } from "react";
import { createPortal } from "react-dom";

import { serializeCatalog } from "../../catalog/portable";
import { activeCanvas, ancestorChain } from "../../document/canvas";
import { findTarget } from "../canvas/selection";
import { editableSelectedIds } from "../core/selection/selection";
import { useEditorSession } from "../provider/editorSession";
import { useLazyPanel } from "../react/useLazyPanel";
import { ModalMark } from "../ui/ModalMark";

import { DesktopHeader } from "./DesktopHeader";
import { InspectorPath } from "./InspectorPath";
import { PhoneControls } from "./PhoneControls";
import { PhoneMore } from "./PhoneMore";
import { ShortcutsHelp } from "./ShortcutsHelp";
import { Toolbar } from "./Toolbar";
import { usePhoneViewport } from "./usePhoneViewport";
import { usePlacement } from "./usePlacement";

import styles from "./panel.module.css";

import type { JsonDraft } from "./JsonPanel";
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
  const [showStyles, onTab] = useState(false);
  const [presence, setPresence] = useState<SessionPresence>();
  const [team, setTeam] = useState(false);
  const [draft, setDraft] = useState<JsonDraft>();

  const VariablesPanel = useLazyPanel(() => import("./VariablesPanel"));
  const JsonPanel = useLazyPanel(() => import("./JsonPanel"));
  const LayersPanel = useLazyPanel(() => import("../layers/LayersPanel"));
  const PhoneCatalog = useLazyPanel(() => import("../catalog/PhoneCatalog"));
  const Catalog = useLazyPanel(() => import("../catalog/CatalogPanel"));
  const ModalsPanel = useLazyPanel(() => import("../modals/ModalsPanel"));
  const Properties = useLazyPanel(() => import("../inspector/PropertiesPanel"));
  const ModalSettings = useLazyPanel(() => import("../inspector/ModalSettings"));
  const { ref, style, handle } = usePlacement(options);
  const {
    environment,
    api,
    phone,
    selected,
    selectedIds,
    selectBlock,
    selectFromEvent,
    tab: activeTab,
    collapsed,
    collapse,
    helpOpen,
    closeHelp,
    notice,
    setNotice,
    revision,
  } = useEditorSession();
  const spacer = usePhoneViewport(phone ? ref : null);
  const { block, duplicate, remove } = commands;
  const tab = drag.dragging ? "layers" : activeTab;
  const canvas = activeCanvas(environment.pageConfig, environment.openedModalId);

  function renderTab() {
    if (tab === "layers") {
      return (
        <LayersPanel
          toggleVisibility={commands.toggleVisibility}
          group={commands.group}
          ungroup={commands.ungroup}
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
      if (phone)
        return (
          <PhoneCatalog
            key={JSON.stringify([selected, canvas.modalId])}
            onTemplate={commands.insertTemplate}
          />
        );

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
      const multiple = selectedIds.length > 1;
      const mixed =
        multiple && !editableSelectedIds(environment.pageConfig, selectedIds, selected).length;

      return (
        <>
          {multiple ? (
            <p className={styles.modalContext}>
              {t("embedded.selectedCount", { count: selectedIds.length })}
            </p>
          ) : null}
          {mixed ? (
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
              {phone && block.type === "richText" && selectedIds.length === 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const target = findTarget(environment.scope, block.id);
                    const prose = target?.matches("[data-rich-text]")
                      ? target
                      : target?.querySelector<HTMLElement>("[data-rich-text]");
                    if (prose) {
                      collapse(true);
                      editing.setRich({ target: prose });
                    }
                  }}
                >
                  {t("phone.text")}
                </button>
              )}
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

  const hideTab = phone && (collapsed || helpOpen);
  const message = notice ? (
    <div role="status" className={styles.notice}>
      {notice}
      <button type="button" title={t("embedded.close")} onClick={() => setNotice("")}>
        <X />
      </button>
    </div>
  ) : null;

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
      data-menu={phone && helpOpen && !api.repairing ? "" : undefined}
      data-panel=""
      data-json={tab === "json" && !helpOpen ? "" : undefined}
      data-collapsed={collapsed && !drag.dragging && !(phone && api.repairing)}
    >
      {phone && createPortal(<div ref={spacer} aria-hidden="true" />, document.body)}
      {phone ? (
        <PhoneControls presence={presence} panel={ref} team={team && helpOpen} setTeam={setTeam} />
      ) : (
        <DesktopHeader
          handle={handle}
          movable={options.draggable !== false}
          tab={tab}
          onClose={onClose}
        />
      )}

      {phone && !collapsed && message}
      {phone ? (
        <PhoneMore collaboration={collaboration} team={team} setTeam={setTeam} onClose={onClose} />
      ) : (
        collaboration
      )}

      <div
        className={styles.contents}
        hidden={phone && (helpOpen || api.repairing)}
        inert={api.repairing}
      >
        {!phone && <Toolbar />}
        {!phone && message}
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
          {hideTab ? null : helpOpen ? (
            <ShortcutsHelp onClose={closeHelp} />
          ) : (
            <Suspense fallback={t("embedded.loading")}>{renderTab()}</Suspense>
          )}
        </div>
      </div>
    </aside>
  );
}
