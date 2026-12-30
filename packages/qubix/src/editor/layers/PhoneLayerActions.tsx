import { t } from "@qubix-editor/locale";
import { FolderInput, Eye, EyeOff, Group, Ungroup } from "lucide-react";

import { hiddenOn } from "../../document/visibility";
import { useEditorSession } from "../provider/editorSession";
import { PhoneDestination } from "../ui/PhoneDestination";
import { useDestination } from "../ui/useDestination";

import styles from "./layers.module.css";

import type { QubixNode } from "../../validation";

type Props = {
  node: QubixNode;
  multiple: boolean;
  toggleVisibility: () => void;
  group: () => void;
  ungroup: () => void;
  move: () => void;
};

export function PhoneLayerActions({
  node,
  multiple,
  toggleVisibility,
  group,
  ungroup,
  move,
}: Props) {
  const { environment } = useEditorSession();
  const hidden = hiddenOn(node);
  const mobile = environment.mode === "mobile";
  const invisible = hidden === "both" || hidden === (environment.mode ?? "desktop");
  const visibilityLabel = mobile
    ? invisible
      ? t("embedded.showMobile")
      : t("embedded.hideMobile")
    : invisible
      ? t("embedded.showDesktop")
      : t("embedded.hideDesktop");

  return (
    <>
      <button type="button" aria-label={visibilityLabel} onClick={toggleVisibility}>
        {invisible ? <EyeOff /> : <Eye />}
      </button>
      {multiple ? (
        <button type="button" aria-label={t("shortcuts.desc.group")} onClick={group}>
          <Group />
        </button>
      ) : node.type === "box" ? (
        <button type="button" aria-label={t("shortcuts.desc.ungroup")} onClick={ungroup}>
          <Ungroup />
        </button>
      ) : null}
      <button type="button" className={styles.move} aria-label={t("phone.move")} onClick={move}>
        <FolderInput />
        <span>{t("phone.move")}</span>
      </button>
    </>
  );
}

export function MovePicker({ id, ids, close }: { id: string; ids: string[]; close: () => void }) {
  const { api, selectIds, setNotice } = useEditorSession();
  const item = { type: "layer" as const, id, ids };
  const destination = useDestination(item);
  const { target } = destination;

  return (
    <div>
      <PhoneDestination destination={destination} />
      <button
        type="button"
        disabled={!target}
        onClick={() => {
          const result = api.core.drop(item, target);

          if (typeof result === "string") {
            selectIds(ids, id);
            close();
          } else setNotice(result.error.message);
        }}
      >
        {t("phone.move")}
      </button>
      <button type="button" onClick={close}>
        {t("phone.cancel")}
      </button>
    </div>
  );
}
