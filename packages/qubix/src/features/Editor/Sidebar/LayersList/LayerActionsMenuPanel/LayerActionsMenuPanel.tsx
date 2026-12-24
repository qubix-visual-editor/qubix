import { Dropdown, Kbd } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { type Key } from "react";

import { type MenuItemConfig, type MenuSectionConfig } from "../useLayerActionsMenu";

import styles from "./styles.module.scss";

type LayerActionsMenuPanelProps = {
  actionSections: MenuSectionConfig[];
  modalTargetItems: MenuItemConfig[];
  disabledKeys: string[];
  onAction: (key: Key) => void;
};

function MenuItemContent({ item }: { item: MenuItemConfig }) {
  return (
    <div className={styles.menuItemRow}>
      <div className={styles.menuItemMain}>
        <span>{item.startContent}</span>
        <div className={styles.menuItemText}>
          <div>{item.label}</div>
          {item.description ? (
            <div className={styles.menuItemDescription}>{item.description}</div>
          ) : null}
        </div>
      </div>
      {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
    </div>
  );
}

export function LayerActionsMenuPanel({
  actionSections,
  modalTargetItems,
  disabledKeys,
  onAction,
}: LayerActionsMenuPanelProps) {
  return (
    <Dropdown.Menu
      aria-label={t("layers.actionsAria")}
      onAction={onAction}
      disabledKeys={disabledKeys}
    >
      {actionSections.map((section) => (
        <Dropdown.Section key={section.key}>
          {section.items.map((item) =>
            item.key === "moveToModal" ? (
              <Dropdown.SubmenuTrigger key={item.key}>
                <Dropdown.Item id={item.key} textValue={item.label}>
                  <MenuItemContent item={item} />
                  <Dropdown.SubmenuIndicator />
                </Dropdown.Item>
                <Dropdown.Popover>
                  <Dropdown.Menu
                    aria-label={t("layers.moveToModalAria")}
                    onAction={onAction}
                    disabledKeys={disabledKeys}
                  >
                    {modalTargetItems.map((target) => (
                      <Dropdown.Item key={target.key} id={target.key} textValue={target.label}>
                        <MenuItemContent item={target} />
                      </Dropdown.Item>
                    ))}
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown.SubmenuTrigger>
            ) : (
              <Dropdown.Item
                key={item.key}
                id={item.key}
                textValue={item.label}
                className={item.danger ? styles.menuItemDanger : undefined}
              >
                <MenuItemContent item={item} />
              </Dropdown.Item>
            ),
          )}
        </Dropdown.Section>
      ))}
    </Dropdown.Menu>
  );
}
