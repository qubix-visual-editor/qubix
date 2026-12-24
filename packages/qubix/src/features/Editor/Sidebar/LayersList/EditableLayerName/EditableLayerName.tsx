import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { memo, useCallback, useEffect, useRef, useState } from "react";

import styles from "./styles.module.scss";

type EditableLayerNameProps = {
  displayName: string;
  defaultName: string;
  isGroup: boolean;
  isExpanded: boolean;
  childCount: number;
  emphasized?: boolean;
  onSave: (title: string) => void;
};

export const EditableLayerName = memo(
  function EditableLayerName({
    displayName,
    defaultName,
    isGroup,
    isExpanded,
    childCount,
    emphasized = false,
    onSave,
  }: EditableLayerNameProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(displayName);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (isEditing && inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
      }
    }, [isEditing]);

    const handleDoubleClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setEditValue(displayName);
        setIsEditing(true);
      },
      [displayName],
    );

    const commitEdit = useCallback(() => {
      setIsEditing(false);
      const trimmed = editValue.trim();

      if (!trimmed || trimmed === defaultName) {
        onSave("");
      } else {
        onSave(trimmed);
      }
    }, [editValue, defaultName, onSave]);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        e.stopPropagation();

        if (e.key === "Enter") {
          e.preventDefault();
          commitEdit();
        } else if (e.key === "Escape") {
          e.preventDefault();
          setIsEditing(false);
          setEditValue(displayName);
        }
      },
      [commitEdit, displayName],
    );

    if (isEditing) {
      return (
        <input
          ref={inputRef}
          className={styles.layerNameInput}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
          onClick={(e) => e.stopPropagation()}
        />
      );
    }

    return (
      <span className={styles.layerNameWrap} onDoubleClick={handleDoubleClick}>
        <span className={clsx(styles.layerDisplayName, emphasized && styles.layerDisplayNameEmphasized)}>
          {displayName}
        </span>
        {isGroup && !isExpanded && childCount > 0 && (
          <span
            className={styles.childCountBadge}
            title={t("layers.nestedItemsTitle", { count: childCount })}
          >
            {childCount}
          </span>
        )}
      </span>
    );
  },
  (prev, next) =>
    prev.displayName === next.displayName &&
    prev.defaultName === next.defaultName &&
    prev.isGroup === next.isGroup &&
    prev.isExpanded === next.isExpanded &&
    prev.childCount === next.childCount &&
    prev.emphasized === next.emphasized,
);
