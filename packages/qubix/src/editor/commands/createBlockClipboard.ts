import { t } from "@qubix-editor/locale";

import { copyBlockToClipboard, parseClipboardPayload } from "../hotkeys/clipboard";

import { editingModalId, type SelectedBlock } from "./getSelectedBlock";

import type { Session } from "../api/useSession";

export function createBlockClipboard(session: Session, selectedBlock: SelectedBlock) {
  const {
    environment,
    selected,
    select,
    selectBlock,
    api: { core },
    setNotice,
  } = session;
  const { block } = selectedBlock;

  const copy = async () => {
    if (!block) {
      return;
    }

    try {
      await copyBlockToClipboard(block);
    } catch {
      setNotice(t("embedded.failed"));
    }
  };

  const paste = (text: string) => {
    const payload = parseClipboardPayload(
      text,
      environment.resolvedCatalog,
      environment.validateConfig,
    );

    if (!payload) {
      if (text.trim()) {
        setNotice(t("embedded.pasteInvalid"));
      }

      return false;
    }

    if (payload.kind === "page") {
      if (!window.confirm(t("embedded.replace"))) {
        return false;
      }

      if (core.applyConfig(payload.config) !== true) {
        return false;
      }

      select(undefined);

      return true;
    }

    const id = core.paste(payload.block, {
      after: selected,
      modalId: editingModalId(selectedBlock),
    });

    if (typeof id !== "string") {
      return false;
    }

    selectBlock(id);

    return true;
  };

  return { copy, paste };
}
