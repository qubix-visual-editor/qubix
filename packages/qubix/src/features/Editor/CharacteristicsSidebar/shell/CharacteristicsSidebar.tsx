import { t } from "@qubix-editor/locale";
import { useStoreMap, useUnit } from "effector-react";
import React, { memo, useMemo } from "react";

import { useEditorSchemas, useEditorSettings } from "@/shared/editorApiContext";
import { type QubixNode } from "@/validation";

import { EDITOR_SIDEBAR_PANEL_CONTENT_BOTTOM_GAP } from "../../layoutConstants";
import { getBlockPathToRoot } from "../../lib/pageConfigReducers";
import {
  $activeModalId,
  $pageBlockTree,
  $selectedFrame,
  $selectedFrameIds,
  $selectedFramesSameType,
  frameSelected,
} from "../../models";
import { createSchemaBlockCharacteristics } from "../Characteristics";
import { areBlockCharacteristicsEqual } from "../Characteristics/form/characteristicsRenderEquality";

import { BlockCharacteristicsTabs } from "./BlockCharacteristicsTabs";
import { ModalSettings } from "./ModalSettings";
import { PageSettings } from "./PageSettings";

import styles from "./CharacteristicsSidebar.module.scss";

function getLayerDisplayName(
  block: QubixNode,
  getName: (block: QubixNode) => string | undefined,
): string {
  return block.layerTitle || getName(block) || block.type;
}

const SelectionBreadcrumbs = memo(function SelectionBreadcrumbs({
  selectedFrame,
}: {
  selectedFrame: QubixNode;
}) {
  const selectFrame = useUnit(frameSelected);
  const settings = useEditorSettings();
  const parentPath = useStoreMap({
    store: $pageBlockTree,
    keys: [selectedFrame.id],
    fn: (blocks, [blockId]) => getBlockPathToRoot(blockId, blocks),
    updateFilter: (next, prev) =>
      next.length !== prev.length || next.some((node, index) => node !== prev[index]),
  });

  if (parentPath.length === 0) {
    return null;
  }

  const currentName = getLayerDisplayName(selectedFrame, settings.layers.getName);

  return (
    <div className={styles.breadcrumb}>
      {parentPath.map((parent, index) => {
        const parentName = getLayerDisplayName(parent, settings.layers.getName);

        return (
          <React.Fragment key={parent.id}>
            {index > 0 && <span className={styles.breadcrumbSeparator}>/</span>}
            <button
              type="button"
              onClick={() => selectFrame(parent.id)}
              className={styles.breadcrumbLink}
              title={parentName}
            >
              {parentName}
            </button>
          </React.Fragment>
        );
      })}
      <span className={styles.breadcrumbSeparator}>/</span>
      <span className={styles.breadcrumbCurrent} title={currentName}>
        {currentName}
      </span>
    </div>
  );
});

export function CharacteristicsSidebar() {
  const activeModalId = useUnit($activeModalId);
  const selectedFrame = useUnit($selectedFrame);
  const selectedFrameIds = useUnit($selectedFrameIds);
  const selectedFramesSameType = useUnit($selectedFramesSameType);

  const selectionCount = selectedFrameIds.length;
  const isMultiSelection = selectionCount > 1;
  const canEditCharacteristics =
    selectedFrame != null && (selectionCount === 1 || selectedFramesSameType);
  const showMixedTypeMessage = selectedFrame != null && isMultiSelection && !selectedFramesSameType;
  const showPageSettings = selectedFrame == null && activeModalId == null;
  const showModalSettings = selectedFrame == null && activeModalId != null;
  const showBreadcrumbs = selectedFrame != null && selectionCount === 1;

  return (
    <div className={styles.root} style={{ paddingBottom: EDITOR_SIDEBAR_PANEL_CONTENT_BOTTOM_GAP }}>
      {selectedFrame ? (
        <div>
          {showBreadcrumbs ? <SelectionBreadcrumbs selectedFrame={selectedFrame} /> : null}
          {showMixedTypeMessage ? (
            <p className={styles.mutedMessage}>{t("properties.mixedTypes")}</p>
          ) : canEditCharacteristics ? (
            <BlockCharacteristicsTabs
              block={selectedFrame}
              targetBlockIds={isMultiSelection ? selectedFrameIds : undefined}
              characteristics={
                <BlockCharacteristics
                  block={selectedFrame}
                  targetBlockIds={isMultiSelection ? selectedFrameIds : undefined}
                />
              }
            />
          ) : null}
        </div>
      ) : showPageSettings ? (
        <PageSettings />
      ) : showModalSettings ? (
        <ModalSettings />
      ) : (
        <p className={styles.mutedMessage}>{t("properties.selectElement")}</p>
      )}
    </div>
  );
}

const BlockCharacteristics = memo(function BlockCharacteristics({
  block,
  targetBlockIds,
}: {
  block: QubixNode;
  targetBlockIds?: string[];
}) {
  const schemas = useEditorSchemas();
  const CharacteristicsComponent = useMemo(() => {
    const schemaEntry = schemas.qubixSchemas[block.type];

    if (!schemaEntry) return null;

    const [schema, defaultProps] = schemaEntry;

    return createSchemaBlockCharacteristics({
      type: block.type,
      schema,
      defaultProps,
    });
  }, [block.type, schemas.qubixSchemas]);

  if (!CharacteristicsComponent) {
    return (
      <p className={styles.mutedMessage}>{t("properties.noneForBlock", { type: block.type })}</p>
    );
  }

  return React.createElement(
    CharacteristicsComponent as React.ComponentType<{
      block: QubixNode;
      targetBlockIds?: string[];
    }>,
    {
      block,
      targetBlockIds,
    },
  );
}, areBlockCharacteristicsEqual);
