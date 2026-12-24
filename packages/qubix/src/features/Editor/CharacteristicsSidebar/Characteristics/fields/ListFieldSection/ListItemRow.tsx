import { Button, Dropdown } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { ArrowDown, ArrowUp, ChevronRight, Copy, MoreVertical, Search, Trash2 } from "lucide-react";

import listStyles from "./styles.module.scss";

export type ListItemRowProps = {
  title: string;
  subtitle?: string;
  badge?: string;
  imageSrc?: string;
  index: number;
  itemsLength: number;
  isActive?: boolean;
  replaceActionLabel?: string;
  onOpen: () => void;
  onReplace?: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
};

export function ListItemRow({
  title,
  subtitle,
  badge,
  imageSrc,
  index,
  itemsLength,
  isActive = false,
  replaceActionLabel,
  onOpen,
  onReplace,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
}: ListItemRowProps) {
  const isFirst = index === 0;
  const isLast = index === itemsLength - 1;

  return (
    <div className={clsx(listStyles.itemRow, isActive && listStyles.itemRowActive)}>
      <button
        type="button"
        className={listStyles.itemOpen}
        aria-label={t("lists.openItem", { title })}
        aria-current={isActive ? "true" : undefined}
        onClick={onOpen}
      >
        {imageSrc ? (
          <img src={imageSrc} alt="" className={listStyles.itemThumb} />
        ) : (
          <span className={listStyles.itemIndex}>{index + 1}</span>
        )}
        <div className={listStyles.itemMeta}>
          <div className={listStyles.itemTitleRow}>
            <p className={listStyles.itemTitle} title={title}>
              {title}
            </p>
            {badge ? <span className={listStyles.badge}>{badge}</span> : null}
          </div>
          {subtitle ? (
            <p className={listStyles.subtitle} title={subtitle}>
              {subtitle}
            </p>
          ) : null}
        </div>
        <ChevronRight className={listStyles.chevron} aria-hidden />
      </button>
      <div className={listStyles.actions}>
        <Dropdown>
          <Dropdown.Trigger>
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={t("lists.actionsAria", { title })}
            >
              <MoreVertical className={listStyles.menuIcon} />
            </Button>
          </Dropdown.Trigger>
          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu
              aria-label={t("lists.actionsAria", { title })}
              onAction={(key) => {
                if (key === "replace") onReplace?.();
                if (key === "duplicate") onDuplicate();
                if (key === "delete") onDelete();
                if (key === "move-up" && !isFirst) onMoveUp();
                if (key === "move-down" && !isLast) onMoveDown();
              }}
            >
              {onReplace ? (
                <Dropdown.Item id="replace" textValue={replaceActionLabel ?? t("lists.replace")}>
                  <span className={listStyles.menuItem}>
                    <Search className={listStyles.menuItemIcon} />
                    {replaceActionLabel ?? t("lists.replace")}
                  </span>
                </Dropdown.Item>
              ) : null}
              {!isFirst ? (
                <Dropdown.Item id="move-up" textValue={t("lists.moveUp")}>
                  <span className={listStyles.menuItem}>
                    <ArrowUp className={listStyles.menuItemIcon} />
                    {t("lists.moveUp")}
                  </span>
                </Dropdown.Item>
              ) : null}
              {!isLast ? (
                <Dropdown.Item id="move-down" textValue={t("lists.moveDown")}>
                  <span className={listStyles.menuItem}>
                    <ArrowDown className={listStyles.menuItemIcon} />
                    {t("lists.moveDown")}
                  </span>
                </Dropdown.Item>
              ) : null}
              <Dropdown.Item id="duplicate" textValue={t("lists.duplicate")}>
                <span className={listStyles.menuItem}>
                  <Copy className={listStyles.menuItemIcon} />
                  {t("lists.duplicate")}
                </span>
              </Dropdown.Item>
              <Dropdown.Item
                id="delete"
                textValue={t("lists.delete")}
                className={listStyles.deleteItem}
              >
                <span className={listStyles.menuItem}>
                  <Trash2 className={listStyles.menuItemIcon} />
                  {t("lists.delete")}
                </span>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>
    </div>
  );
}
