import { describe, expect, it, vi } from "vitest";

import { type QubixNode } from "@/validation";

import { type EditorPageConfig } from "../models/editorPageConfig";

import {
  applyModalRemoval,
  applyModalRename,
  buildDeleteModalConfirmMessage,
  confirmModalRemoval,
} from "./useContextSwitcher";

function textBlock(text: string): QubixNode<"text", { text: string }> {
  return {
    id: `id_${text}`,
    type: "text",
    props: { text },
    layout: {},
  };
}

function createConfig(blocks: QubixNode[]): EditorPageConfig {
  return {
    version: "test",
    blocks,
    pageSettings: {},
    modals: {},
  } as EditorPageConfig;
}

describe("useContextSwitcher helpers", () => {
  it("builds confirm message without references", () => {
    expect(buildDeleteModalConfirmMessage("Promo", 0)).toBe("Delete modal «Promo»?");
  });

  it("builds confirm message with references warning", () => {
    expect(buildDeleteModalConfirmMessage("Promo", 2)).toBe(
      "Delete modal «Promo»?\n\nFound 2 link(s) to this modal. After deletion, they will no longer open it.",
    );
  });

  it("passes base message to confirm when references are absent", () => {
    const confirm = vi.fn(() => true);
    const config = createConfig([textBlock("https://example.com external link")]);

    const result = confirmModalRemoval({
      config,
      modalId: "promo",
      getModalDisplayTitle: () => "Promo",
      confirm,
    });

    expect(result).toBe(true);
    expect(confirm).toHaveBeenCalledWith("Delete modal «Promo»?");
  });

  it("passes warning message to confirm when references are present", () => {
    const confirm = vi.fn(() => false);
    const config = createConfig([textBlock("modal://promo")]);

    const result = confirmModalRemoval({
      config,
      modalId: "promo",
      getModalDisplayTitle: () => "Promo",
      confirm,
    });

    expect(result).toBe(false);
    expect(confirm).toHaveBeenCalledWith(
      "Delete modal «Promo»?\n\nFound 1 link(s) to this modal. After deletion, they will no longer open it.",
    );
  });

  it("does not delete modal when confirmation is rejected", () => {
    const deleteModal = vi.fn();
    const removed = applyModalRemoval({
      modalId: "promo",
      confirmDeleteModal: () => false,
      deleteModal,
    });

    expect(removed).toBe(false);
    expect(deleteModal).not.toHaveBeenCalled();
  });

  it("deletes modal when confirmation is accepted", () => {
    const deleteModal = vi.fn();
    const removed = applyModalRemoval({
      modalId: "promo",
      confirmDeleteModal: () => true,
      deleteModal,
    });

    expect(removed).toBe(true);
    expect(deleteModal).toHaveBeenCalledWith("promo");
  });

  it("saves modal title and closes rename mode", () => {
    const changeModalTitle = vi.fn();
    const closeRename = vi.fn();

    applyModalRename({
      modalId: "promo",
      draftTitle: "Promo modal",
      changeModalTitle,
      closeRename,
    });

    expect(changeModalTitle).toHaveBeenCalledWith({
      modalId: "promo",
      title: "Promo modal",
    });
    expect(closeRename).toHaveBeenCalledTimes(1);
  });
});
