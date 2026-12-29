import { t } from "@qubix-editor/locale";
import { AppWindow, CornerLeftUp, Eye, EyeOff, GripVertical } from "lucide-react";

import { locate, modalTitle } from "../../document/canvas";
import { hiddenOn } from "../../document/visibility";
import { blockName } from "../core/commands/blockName";
import { selectionForDrag } from "../core/selection/selection";
import { BlockActions } from "../ui/BlockActions";
import { modalContextLabel } from "../ui/modalContextLabel";

import styles from "./overlay.module.css";

import type { Session } from "../api/useSession";
import type { Commands } from "../commands/createCommands";
import type { StartDrag } from "../dnd/useDrag";
import type { EmbeddedEnvironment } from "../provider/context";

export function BlockToolbar({
  commands,
  environment,
  start,
  selectBlock,
}: {
  commands: Commands;
  environment: EmbeddedEnvironment;
  start: StartDrag;
  selectBlock: Session["selectBlock"];
}) {
  const { block, parent, edit, toggleVisibility } = commands;

  if (!block) return null;

  const name = blockName(environment, block);
  const parentName = parent && blockName(environment, parent);
  const modalId = locate(environment.pageConfig, block.id)?.modalId;
  const windowTitle = modalId ? modalTitle(environment.pageConfig, modalId) : undefined;
  const hidden = hiddenOn(block);
  const mobile = environment.mode === "mobile";
  const invisible = hidden === "both" || hidden === (environment.mode ?? "desktop");
  const toggleLabel = mobile
    ? invisible
      ? t("embedded.showMobile")
      : t("embedded.hideMobile")
    : invisible
      ? t("embedded.showDesktop")
      : t("embedded.hideDesktop");
  const label = windowTitle ? `${modalContextLabel(windowTitle)} · ${name}` : name;

  return (
    <div data-block-toolbar="" className={styles.toolbar} role="group" aria-label={label}>
      <button
        type="button"
        className={styles.grip}
        title={t("embedded.move")}
        onPointerDown={(e) => {
          const ids = selectionForDrag(environment.selectedIds, block.id);

          start(
            e,
            { type: "layer", id: block.id, ids },
            ids.length > 1 ? t("embedded.selectedCount", { count: ids.length }) : name,
          );
        }}
      >
        <GripVertical />
      </button>
      {windowTitle ? (
        <span className={styles.modal} title={modalContextLabel(windowTitle)}>
          <AppWindow aria-hidden="true" />
          <span>{t("embedded.modal")}</span>
        </span>
      ) : null}
      {parent && (
        <button
          type="button"
          className={styles.parent}
          title={t("embedded.parent") + " · " + parentName}
          onClick={() => selectBlock(parent.id, false)}
        >
          <CornerLeftUp />
          <span>{parentName}</span>
        </button>
      )}
      <button type="button" className={styles.name} title={name} onClick={edit}>
        <span>{name}</span>
      </button>
      <button type="button" title={toggleLabel} onClick={toggleVisibility}>
        {invisible ? <EyeOff /> : <Eye />}
      </button>
      <BlockActions commands={commands} />
    </div>
  );
}
