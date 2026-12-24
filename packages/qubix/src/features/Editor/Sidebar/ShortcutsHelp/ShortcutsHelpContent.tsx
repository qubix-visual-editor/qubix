import { Kbd } from "@heroui/react";
import { t, type MessageKey } from "@qubix-editor/locale";
import React from "react";

import { isMacPlatform } from "@/lib/keyModifiers";

import styles from "./styles.module.scss";

type ShortcutCategory = "Canvas" | "Blocks" | "Navigate" | "PanelsView";

type ShortcutItem = {
  keys: string[];
  descriptionKey: MessageKey;
  category: ShortcutCategory;
};

const shortcuts: ShortcutItem[] = [
  {
    keys: ["Click"],
    descriptionKey: "shortcuts.desc.selectSingle",
    category: "Canvas",
  },
  {
    keys: ["Ctrl", "Click"],
    descriptionKey: "shortcuts.desc.toggleSelection",
    category: "Canvas",
  },
  {
    keys: ["Drag"],
    descriptionKey: "shortcuts.desc.dragGroup",
    category: "Canvas",
  },
  {
    keys: ["Esc"],
    descriptionKey: "shortcuts.desc.clearSelection",
    category: "Canvas",
  },
  {
    keys: ["P"],
    descriptionKey: "shortcuts.desc.togglePreview",
    category: "Canvas",
  },
  {
    keys: ["Ctrl", "D"],
    descriptionKey: "shortcuts.desc.duplicate",
    category: "Blocks",
  },
  {
    keys: ["Ctrl", "Shift", "D"],
    descriptionKey: "shortcuts.desc.duplicateWithChildren",
    category: "Blocks",
  },
  {
    keys: ["Ctrl", "C"],
    descriptionKey: "shortcuts.desc.copy",
    category: "Blocks",
  },
  {
    keys: ["Ctrl", "V"],
    descriptionKey: "shortcuts.desc.paste",
    category: "Blocks",
  },
  {
    keys: ["Delete"],
    descriptionKey: "shortcuts.desc.delete",
    category: "Blocks",
  },
  {
    keys: ["Ctrl", "G"],
    descriptionKey: "shortcuts.desc.group",
    category: "Blocks",
  },
  {
    keys: ["Ctrl", "Shift", "G"],
    descriptionKey: "shortcuts.desc.ungroup",
    category: "Blocks",
  },
  {
    keys: ["Ctrl", "]"],
    descriptionKey: "shortcuts.desc.moveLayersUp",
    category: "Blocks",
  },
  {
    keys: ["Ctrl", "["],
    descriptionKey: "shortcuts.desc.moveLayersDown",
    category: "Blocks",
  },
  {
    keys: ["↑"],
    descriptionKey: "shortcuts.desc.selectPrevious",
    category: "Navigate",
  },
  {
    keys: ["↓"],
    descriptionKey: "shortcuts.desc.selectNext",
    category: "Navigate",
  },
  {
    keys: ["Ctrl", "↑"],
    descriptionKey: "shortcuts.desc.selectParent",
    category: "Navigate",
  },
  {
    keys: ["Ctrl", "↓"],
    descriptionKey: "shortcuts.desc.selectFirstChild",
    category: "Navigate",
  },
  {
    keys: ["Enter"],
    descriptionKey: "shortcuts.desc.selectFirstChild",
    category: "Navigate",
  },
  {
    keys: ["Ctrl", "Z"],
    descriptionKey: "shortcuts.desc.undo",
    category: "Navigate",
  },
  {
    keys: ["Ctrl", "Shift", "Z"],
    descriptionKey: "shortcuts.desc.redo",
    category: "Navigate",
  },
  {
    keys: ["Ctrl", "1"],
    descriptionKey: "shortcuts.desc.toggleLayers",
    category: "PanelsView",
  },
  {
    keys: ["Ctrl", "2"],
    descriptionKey: "shortcuts.desc.togglePageConfig",
    category: "PanelsView",
  },
  {
    keys: ["Ctrl", "/"],
    descriptionKey: "shortcuts.desc.showHelp",
    category: "PanelsView",
  },
  {
    keys: ["?"],
    descriptionKey: "shortcuts.desc.showHelp",
    category: "PanelsView",
  },
  {
    keys: ["Ctrl", "+"],
    descriptionKey: "shortcuts.desc.zoomIn",
    category: "PanelsView",
  },
  {
    keys: ["Ctrl", "-"],
    descriptionKey: "shortcuts.desc.zoomOut",
    category: "PanelsView",
  },
  {
    keys: ["Ctrl", "0"],
    descriptionKey: "shortcuts.desc.resetZoom",
    category: "PanelsView",
  },
  {
    keys: ["Shift", "1"],
    descriptionKey: "shortcuts.desc.fitToScreen",
    category: "PanelsView",
  },
];

const categoryNameKeys: Record<ShortcutCategory, MessageKey> = {
  Canvas: "shortcuts.category.canvas",
  Blocks: "shortcuts.category.blocks",
  Navigate: "shortcuts.category.navigate",
  PanelsView: "shortcuts.category.panelsView",
};

const categoryNoteKeys: Partial<Record<ShortcutCategory, MessageKey>> = {
  Canvas: "shortcuts.note.canvas",
};

const categoryColumns: ShortcutCategory[][] = [
  ["Canvas", "Navigate"],
  ["Blocks", "PanelsView"],
];

const shortcutsByCategory = shortcuts.reduce(
  (acc, shortcut) => {
    if (!acc[shortcut.category]) {
      acc[shortcut.category] = [];
    }
    acc[shortcut.category].push(shortcut);
    return acc;
  },
  {} as Record<ShortcutCategory, ShortcutItem[]>,
);

function formatKey(key: string, isMac: boolean): string {
  if (key === "Ctrl") {
    return isMac ? "⌘" : t("shortcuts.key.ctrl");
  }
  if (key === "Shift") return t("shortcuts.key.shift");
  if (key === "↑") return "↑";
  if (key === "↓") return "↓";
  if (key === "Delete") return t("shortcuts.key.delete");
  if (key === "Escape") return "Esc";
  if (key === "Click") return t("shortcuts.key.click");
  if (key === "Drag") return t("shortcuts.key.drag");
  if (key === "Tab") return "Tab";
  if (key === "/") return "/";
  if (key === "+") return "+";
  if (key === "-") return "−";
  if (key === "]") return "]";
  if (key === "[") return "[";
  return key;
}

export function ShortcutsHelpContent() {
  const isMac = isMacPlatform();

  return (
    <div className={styles.grid}>
      {categoryColumns.map((categories) => (
        <div key={categories.join("-")} className={styles.column}>
          {categories.map((category) => {
            const items = shortcutsByCategory[category];
            const noteKey = categoryNoteKeys[category];

            return (
              <section key={category}>
                <h3 className={styles.categoryTitle}>{t(categoryNameKeys[category])}</h3>
                {noteKey ? <p className={styles.categoryNote}>{t(noteKey)}</p> : null}
                <ul className={styles.shortcutList}>
                  {items.map((shortcut, index) => (
                    <li key={`${category}-${index}`} className={styles.shortcutItem}>
                      <p className={styles.shortcutDescription}>{t(shortcut.descriptionKey)}</p>
                      <div className={styles.shortcutKeys}>
                        {shortcut.keys.map((key, keyIndex) => (
                          <React.Fragment key={keyIndex}>
                            {keyIndex > 0 && <span className={styles.keySeparator}>+</span>}
                            <Kbd>{formatKey(key, isMac)}</Kbd>
                          </React.Fragment>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ))}
    </div>
  );
}
