import { t } from "@qubix-editor/locale";

import { ancestorChain } from "../../document/canvas";
import { findTarget } from "../canvas/selection";
import { editableSelectedIds } from "../core/selection/selection";
import { useEditorSession } from "../provider/editorSession";

import { InspectorPath } from "./InspectorPath";

import styles from "./panel.module.css";

import type { PanelTabs } from "./usePanelTabs";
import type { Commands } from "../commands/createCommands";
import type { useCanvasEditing } from "../inline-editing/useCanvasEditing";
import type { UseEditorOptions } from "../types";

type Props = PanelTabs["inspector"] & {
  commands: Commands;
  modalId?: string;
  setRich: ReturnType<typeof useCanvasEditing>["setRich"];
  styleBlockTypes: UseEditorOptions["styleBlockTypes"];
};

export function InspectorTab({
  commands,
  modalId,
  setRich,
  styleBlockTypes,
  showStyles,
  onTab,
  Properties,
  ModalSettings,
}: Props) {
  const { environment, selected, selectedIds, selectBlock, revision, phone, collapse } =
    useEditorSession();
  const { block } = commands;

  if (!block) {
    if (!modalId) return <p className={styles.empty}>{t("embedded.pick")}</p>;

    return (
      <ModalSettings
        key={modalId}
        modalId={modalId}
        title={environment.pageConfig.modals[modalId]?.title ?? ""}
        onRename={(title) => commands.renameModal(modalId, title)}
      />
    );
  }

  const multiple = selectedIds.length > 1;
  const single = selectedIds.length === 1;
  const count = multiple && (
    <p className={styles.modalContext}>
      {t("embedded.selectedCount", { count: selectedIds.length })}
    </p>
  );

  if (multiple && !editableSelectedIds(environment.pageConfig, selectedIds, selected).length) {
    return (
      <>
        {count}
        <p className={styles.muted}>{t("properties.mixedTypes")}</p>
      </>
    );
  }

  const editRichText = () => {
    const target = findTarget(environment.scope, block.id);
    const prose = target?.matches("[data-rich-text]")
      ? target
      : target?.querySelector<HTMLElement>("[data-rich-text]");

    if (!prose) return;

    collapse(true);
    setRich({ target: prose });
  };

  return (
    <>
      {count}
      {single && (
        <InspectorPath
          chain={ancestorChain(environment.pageConfig, selected)}
          environment={environment}
          onSelect={selectBlock}
        />
      )}
      {phone && single && block.type === "richText" && (
        <button type="button" onClick={editRichText}>
          {t("phone.text")}
        </button>
      )}
      <Properties
        key={[block.id, selectedIds.join(","), environment.mode, revision].join(":")}
        block={block}
        environment={environment}
        showStyles={showStyles}
        onTab={onTab}
        styleBlockTypes={styleBlockTypes}
        onPatch={commands.patch}
      />
    </>
  );
}
