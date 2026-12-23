import { t } from "@qubix-editor/locale";

import { pasteBlock } from "../core/commands/blockMutations";
import { sanitizeRichTextPage } from "../core/commands/sanitizeRichTextBlock";
import { copyBlockToClipboard, parseClipboardPayload } from "../hotkeys/clipboard";

import { editingModalId, type SelectedBlock } from "./getSelectedBlock";

import type { Session } from "../api/useSession";

export function createBlockClipboard(session: Session, selectedBlock: SelectedBlock) {
  const { environment, selected, select, selectBlock, commit, setNotice } = session;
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

      if (!commit(sanitizeRichTextPage(payload.config))) {
        return false;
      }

      select(undefined);
      return true;
    }

    const next = pasteBlock(
      environment.pageConfig,
      payload.block,
      selected,
      editingModalId(selectedBlock),
    );

    if (!commit(next.config)) {
      return false;
    }

    selectBlock(next.id);
    return true;
  };

  return { copy, paste };
}
