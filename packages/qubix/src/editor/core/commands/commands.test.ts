import { describe, expect, it } from "vitest";

import {
  activeCanvas,
  ancestorChain,
  countModalReferences,
  deleteModal,
  modalTitle,
  renameModal,
} from "../../../document/canvas";
import { createModal } from "../../../document/modals";

import type { PageConfig, QubixNode } from "../../../validation";

const node = (id: string, children?: QubixNode[]): QubixNode => ({
  id,
  type: children ? "box" : "text",
  props: {},
  layout: {},
  ...(children ? { children } : {}),
});

const page = {
  version: "1.0.0",
  blocks: [node("section", [node("tabs", [node("alerts", [node("text")])])])],
  modals: {
    dialog: {
      title: "Dialog",
      blocks: [node("modal-box", [node("modal-text")])],
    },
  },
} as PageConfig;

describe("ancestorChain", () => {
  it("returns the nesting path from the root block to the selected node", () => {
    expect(ancestorChain(page, "text").map((item) => item.id)).toEqual([
      "section",
      "tabs",
      "alerts",
      "text",
    ]);
  });

  it("resolves nested blocks inside modals", () => {
    expect(ancestorChain(page, "modal-text").map((item) => item.id)).toEqual([
      "modal-box",
      "modal-text",
    ]);
  });
});

describe("activeCanvas", () => {
  it("returns the page tree when no modal is open", () => {
    expect(activeCanvas(page, null)).toEqual({
      modalId: undefined,
      blocks: page.blocks,
      title: undefined,
    });
  });

  it("returns the open modal tree", () => {
    expect(activeCanvas(page, "dialog")).toEqual({
      modalId: "dialog",
      blocks: page.modals.dialog.blocks,
      title: "Dialog",
    });
  });

  it("falls back to the modal id when the title is empty", () => {
    expect(
      modalTitle(
        { ...page, modals: { dialog: { title: "  ", blocks: page.modals.dialog.blocks } } },
        "dialog",
      ),
    ).toBe("dialog");
  });
});

describe("modal config", () => {
  it("creates an empty modal with the default title and width", () => {
    const { modalId, config } = createModal(page);

    expect(modalId.startsWith("modal-")).toBe(true);
    expect(config.modals[modalId]).toEqual({
      blocks: [],
      title: "Modal",
      width: 600,
    });
    expect(config.modals.dialog).toBe(page.modals.dialog);
  });

  it("renames a modal and falls back to the id when the title is cleared", () => {
    expect(renameModal(page, "dialog", "Contact").modals.dialog.title).toBe("Contact");
    expect(renameModal(page, "dialog", "  Contact  ").modals.dialog.title).toBe("  Contact  ");
    expect(renameModal(page, "dialog", "   ").modals.dialog.title).toBeUndefined();
    expect(renameModal(page, "dialog", "Dialog")).toBe(page);
    expect(renameModal(page, "missing", "Contact")).toBe(page);
  });

  it("deletes a modal from the page config", () => {
    expect(deleteModal(page, "dialog").modals).toEqual({});
    expect(deleteModal(page, "missing")).toBe(page);
  });

  it("counts modal links without matching a longer id", () => {
    const linked = {
      ...page,
      blocks: [
        {
          id: "cta",
          type: "button",
          props: { href: { href: "modal://dialog" } },
          layout: {},
        },
        {
          id: "other",
          type: "button",
          props: { href: { href: "modal://dialog-extra" } },
          layout: {},
        },
      ],
      modals: {
        ...page.modals,
        nested: {
          blocks: [
            {
              id: "again",
              type: "button",
              props: { href: { href: "modal://dialog" } },
              layout: {},
            },
          ],
        },
      },
    } as PageConfig;

    expect(countModalReferences(linked, "dialog")).toBe(2);
    expect(countModalReferences(linked, "dialog-extra")).toBe(1);
  });
});
