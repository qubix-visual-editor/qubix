import { describe, expect, it } from "vitest";

import {
  selectionFromId,
  selectionFromIds,
  selectionOutsideModals,
  toggleSelection,
} from "./selectionState";

import type { PageConfig, QubixNode } from "../../validation";

const node = (id: string): QubixNode => ({
  id,
  type: "text",
  props: {},
  layout: {},
});

const page = {
  version: "1.0.0",
  blocks: [node("page-block")],
  modals: {
    dialog: {
      title: "Dialog",
      blocks: [node("modal-block")],
    },
  },
} as PageConfig;

describe("selectionState", () => {
  it("builds a single-id selection and clears it", () => {
    expect(selectionFromId("page-block")).toEqual({
      active: "page-block",
      ids: ["page-block"],
    });
    expect(selectionFromId()).toEqual({ ids: [] });
  });

  it("deduplicates ids and keeps a preferred active id", () => {
    expect(selectionFromIds(["a", "b", "a"], "a")).toEqual({
      ids: ["a", "b"],
      active: "a",
    });
  });

  it("toggles membership and moves the active id", () => {
    expect(toggleSelection({ ids: ["a"], active: "a" }, "b")).toEqual({
      ids: ["a", "b"],
      active: "b",
    });
    expect(toggleSelection({ ids: ["a", "b"], active: "b" }, "b")).toEqual({
      ids: ["a"],
      active: "a",
    });
  });

  it("drops modal blocks when the modal canvas closes", () => {
    expect(
      selectionOutsideModals(page, {
        ids: ["page-block", "modal-block"],
        active: "modal-block",
      }),
    ).toEqual({
      ids: ["page-block"],
      active: "page-block",
    });
  });
});
