import { t, type MessageKey } from "@qubix-editor/locale";
import { X } from "lucide-react";
import { Fragment } from "react";

import { isMacPlatform } from "../hotkeys/keys";

import styles from "./panel.module.css";

type ShortcutCategory = "canvas" | "blocks" | "navigate" | "panelsView";

type ShortcutItem = {
  keys: string[];
  descriptionKey: MessageKey;
  category: ShortcutCategory;
};

const shortcuts: ShortcutItem[] = [
  { keys: ["Click"], descriptionKey: "shortcuts.desc.selectSingle", category: "canvas" },
  { keys: ["Ctrl", "Click"], descriptionKey: "shortcuts.desc.toggleSelection", category: "canvas" },
  { keys: ["Drag"], descriptionKey: "shortcuts.desc.dragGroup", category: "canvas" },
  { keys: ["Esc"], descriptionKey: "shortcuts.desc.clearSelection", category: "canvas" },
  { keys: ["Ctrl", "G"], descriptionKey: "shortcuts.desc.group", category: "blocks" },
  { keys: ["Ctrl", "Shift", "G"], descriptionKey: "shortcuts.desc.ungroup", category: "blocks" },
  { keys: ["Ctrl", "D"], descriptionKey: "shortcuts.desc.duplicate", category: "blocks" },
  { keys: ["Ctrl", "C"], descriptionKey: "shortcuts.desc.copy", category: "blocks" },
  { keys: ["Ctrl", "V"], descriptionKey: "shortcuts.desc.paste", category: "blocks" },
  { keys: ["Delete"], descriptionKey: "shortcuts.desc.delete", category: "blocks" },
  { keys: ["Ctrl", "]"], descriptionKey: "shortcuts.desc.moveLayersUp", category: "blocks" },
  { keys: ["Ctrl", "["], descriptionKey: "shortcuts.desc.moveLayersDown", category: "blocks" },
  { keys: ["↑"], descriptionKey: "shortcuts.desc.selectPrevious", category: "navigate" },
  { keys: ["↓"], descriptionKey: "shortcuts.desc.selectNext", category: "navigate" },
  { keys: ["Ctrl", "↑"], descriptionKey: "shortcuts.desc.selectParent", category: "navigate" },
  { keys: ["Ctrl", "↓"], descriptionKey: "shortcuts.desc.selectFirstChild", category: "navigate" },
  { keys: ["Enter"], descriptionKey: "shortcuts.desc.selectFirstChild", category: "navigate" },
  { keys: ["Ctrl", "Z"], descriptionKey: "shortcuts.desc.undo", category: "navigate" },
  { keys: ["Ctrl", "Shift", "Z"], descriptionKey: "shortcuts.desc.redo", category: "navigate" },
  { keys: ["Ctrl", "1"], descriptionKey: "shortcuts.desc.toggleLayers", category: "panelsView" },
  {
    keys: ["Ctrl", "2"],
    descriptionKey: "shortcuts.desc.toggleComponents",
    category: "panelsView",
  },
  { keys: ["Ctrl", "3"], descriptionKey: "shortcuts.desc.toggleModals", category: "panelsView" },
  { keys: ["?"], descriptionKey: "shortcuts.desc.showHelp", category: "panelsView" },
  { keys: ["Ctrl", "/"], descriptionKey: "shortcuts.desc.showHelp", category: "panelsView" },
];

const categoryNameKeys: Record<ShortcutCategory, MessageKey> = {
  canvas: "shortcuts.category.canvas",
  blocks: "shortcuts.category.blocks",
  navigate: "shortcuts.category.navigate",
  panelsView: "shortcuts.category.panelsView",
};

const categories: ShortcutCategory[] = ["canvas", "blocks", "navigate", "panelsView"];

function formatKey(key: string, isMac: boolean) {
  if (key === "Ctrl") {
    return isMac ? "⌘" : t("shortcuts.key.ctrl");
  }

  if (key === "Shift") return t("shortcuts.key.shift");

  if (key === "Delete") return t("shortcuts.key.delete");

  if (key === "Click") return t("shortcuts.key.click");

  if (key === "Drag") return t("shortcuts.key.drag");

  if (key === "Esc") return "Esc";

  return key;
}

export function ShortcutsHelp({ onClose }: { onClose: () => void }) {
  const isMac = isMacPlatform();

  return (
    <div className={styles.help} data-shortcuts-help="">
      <div className={styles.helpHeader}>
        <h2>{t("sidebar.keyboardShortcuts")}</h2>
        <button type="button" title={t("embedded.close")} onClick={onClose}>
          <X />
        </button>
      </div>
      <p className={styles.helpNote}>{t("shortcuts.note.canvas")}</p>
      {categories.map((category) => (
        <section key={category} className={styles.helpSection}>
          <h3>{t(categoryNameKeys[category])}</h3>
          <ul>
            {shortcuts
              .filter((item) => item.category === category)
              .map((item) => (
                <li key={`${item.descriptionKey}-${item.keys.join("+")}`}>
                  <span>{t(item.descriptionKey)}</span>
                  <span className={styles.helpKeys}>
                    {item.keys.map((key, index) => (
                      <Fragment key={`${key}-${index}`}>
                        {index > 0 ? <span>+</span> : null}
                        <kbd>{formatKey(key, isMac)}</kbd>
                      </Fragment>
                    ))}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
