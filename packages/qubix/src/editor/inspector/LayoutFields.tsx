import { Button, Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { Link2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { PADDING_FIELDS, type PaddingField } from "../../document/paddingValue";
import { editDeviceValue } from "../../document/responsive";
import { getLayoutForMode } from "../../integration/utils";
import { isContentSizedBlock } from "../../shared/contentSizedBlockTypes";
import { defaultSupportsHeight } from "../../shared/supportsHeight";

import { IconToggle } from "./IconToggle";
import { PaddingBox } from "./PaddingBox";

import styles from "./inspector.module.css";

import type { DeviceTuple, QubixLayout, QubixNode } from "../../validation";
import type { EmbeddedEnvironment } from "../provider/context";

export type Patch = (changes: {
  props?: Record<string, unknown>;
  layout?: Partial<QubixLayout>;
  attrs?: QubixNode["attrs"];
}) => boolean;

export function LayoutFields({
  block,
  environment,
  onPatch,
}: {
  block: QubixNode;
  environment: EmbeddedEnvironment;
  onPatch: Patch;
}) {
  const [linked, link] = useState(false);
  const { layout, attrs = [] } = block;
  const mode = environment.mode ?? "desktop";
  const values = getLayoutForMode(layout, mode);

  function change(keys: (keyof QubixLayout)[], value?: string | number | boolean) {
    const patch: Partial<QubixLayout> = {};
    for (const key of keys) {
      const current = layout[key] as DeviceTuple<unknown> | undefined;
      const next = editDeviceValue(current, mode, value);
      Object.assign(patch, { [key]: next });
    }
    onPatch({ layout: patch });
  }

  const height =
    !isContentSizedBlock(block.type) &&
    (environment.supportsHeight ?? defaultSupportsHeight)(block.type);
  const paddingValues = Object.fromEntries(
    PADDING_FIELDS.map((key) => [key, values[key]]),
  ) as Partial<Record<PaddingField, string>>;
  const canResetPadding = PADDING_FIELDS.some((key) => values[key] != null);

  return (
    <>
      <details open>
        <summary>{t("embedded.layout")}</summary>
        <div className={styles.section}>
          <div className={styles.row}>
            <span>{t("embedded.align")}</span>
            <IconToggle
              value={values.alignment ?? "left"}
              options={["left", "center", "right"]}
              variant="block"
              stretch={false}
              ariaLabel={t("embedded.align")}
              onChange={(alignment) => change(["alignment"], alignment)}
            />
          </div>
          <div className={styles.sizeGrid}>
            <label className={styles.compactField}>
              <span>W</span>
              <input
                type="number"
                min={0}
                placeholder="Auto"
                aria-label={t("embedded.width")}
                value={values.maxWidth?.toString() ?? ""}
                onChange={(event) =>
                  change(
                    ["maxWidth"],
                    event.target.value === "" ? undefined : Math.max(0, +event.target.value),
                  )
                }
              />
            </label>
            {height ? (
              <label className={styles.compactField}>
                <span>H</span>
                <input
                  type="number"
                  min={0}
                  placeholder="Auto"
                  aria-label={t("embedded.height")}
                  value={values.height?.toString() ?? ""}
                  onChange={(event) =>
                    change(
                      ["height"],
                      event.target.value === "" ? undefined : Math.max(0, +event.target.value),
                    )
                  }
                />
              </label>
            ) : null}
          </div>
          <div className={styles.row}>
            <span>{t("embedded.padding")}</span>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={t("embedded.link")}
              aria-pressed={linked}
              onClick={() => link(!linked)}
            >
              <Link2 />
            </button>
          </div>
          <PaddingBox
            values={paddingValues}
            canReset={canResetPadding}
            onChange={(field, next) =>
              change(linked ? [...PADDING_FIELDS] : [field], next === "" ? undefined : next)
            }
            onReset={() => change([...PADDING_FIELDS])}
          />
        </div>
      </details>
      <details>
        <summary>{t("embedded.attrs")}</summary>
        <div className={styles.section}>
          <div className={styles.attrsHeader}>
            <Button
              isIconOnly
              size="sm"
              variant="secondary"
              aria-label={t("embedded.attribute")}
              onPress={() => onPatch({ attrs: [...attrs, { key: "", value: "" }] })}
            >
              <Plus />
            </Button>
          </div>
          {attrs.map((attr, index) => (
            <div key={index} className={styles.attrRow}>
              {(["key", "value"] as const).map((part) => (
                <Input
                  key={part}
                  placeholder={t(`embedded.${part}`)}
                  variant="secondary"
                  fullWidth
                  aria-label={t(`embedded.${part}`)}
                  value={attr[part]}
                  onChange={(event) =>
                    onPatch({
                      attrs: attrs.map((entry, entryIndex) =>
                        index === entryIndex ? { ...entry, [part]: event.target.value } : entry,
                      ),
                    })
                  }
                />
              ))}
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label={t("embedded.delete")}
                onPress={() =>
                  onPatch({ attrs: attrs.filter((_, entryIndex) => entryIndex !== index) })
                }
              >
                <Trash2 />
              </Button>
            </div>
          ))}
        </div>
      </details>
    </>
  );
}
