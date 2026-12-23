import { t } from "@qubix-editor/locale";
import { ArrowUp, ArrowDown, Copy, Trash2 } from "lucide-react";

import { modifierLabel, shortcutTitle } from "../hotkeys/keys";

import type { Commands } from "../commands/createCommands";

export function BlockActions({ commands }: { commands: Commands }) {
  const { block, move, duplicate, remove, canMoveUp, canMoveDown } = commands;
  const mod = modifierLabel();

  if (!block) return null;

  return (
    <>
      <button type="button" disabled={!canMoveUp} title={t("embedded.up")} onClick={() => move(-1)}>
        <ArrowUp />
      </button>
      <button
        type="button"
        disabled={!canMoveDown}
        title={t("embedded.down")}
        onClick={() => move(1)}
      >
        <ArrowDown />
      </button>
      <button
        type="button"
        title={shortcutTitle(t("embedded.copy"), `${mod}+D`)}
        onClick={() => duplicate(block.id)}
      >
        <Copy />
      </button>
      <button
        type="button"
        title={shortcutTitle(t("embedded.delete"), t("shortcuts.key.delete"))}
        onClick={() => remove(block.id)}
      >
        <Trash2 />
      </button>
    </>
  );
}
