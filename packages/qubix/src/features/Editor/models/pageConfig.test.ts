import { fork, allSettled } from "effector";
import { describe, expect, it } from "vitest";

import { DEFAULT_MODAL_WIDTH } from "@/validation";

import { type IncomingEditorPageConfig } from "./editorPageConfig";
import {
  $activeModalId,
  $pageConfig,
  getModalWidth,
  modalAdded,
  modalWidthChanged,
  pageConfigSettled,
} from "./pageConfig";

function createBaseConfig(
  overrides: Partial<IncomingEditorPageConfig> = {},
): IncomingEditorPageConfig {
  return {
    version: "test",
    blocks: [],
    pageSettings: {},
    ...overrides,
  };
}

describe("pageConfig modal flow", () => {
  it("normalizes legacy config without modals", async () => {
    const scope = fork();

    await allSettled(pageConfigSettled, {
      scope,
      params: createBaseConfig(),
    });

    expect(scope.getState($pageConfig).modals).toEqual({});
  });

  it("activates the same modal that was just created", async () => {
    const scope = fork();

    await allSettled(pageConfigSettled, {
      scope,
      params: createBaseConfig({ modals: {} }),
    });
    await allSettled(modalAdded, { scope });

    const pageConfig = scope.getState($pageConfig);
    const [createdModalId] = Object.keys(pageConfig.modals);

    expect(createdModalId).toBeDefined();
    if (!createdModalId) {
      throw new Error("Modal id was not generated");
    }

    expect(pageConfig.modals[createdModalId]).toBeDefined();
    expect(pageConfig.modals[createdModalId]?.width).toBe(DEFAULT_MODAL_WIDTH);
    expect(scope.getState($activeModalId)).toBe(createdModalId);
  });

  it("resolves missing modal width to default and updates via modalWidthChanged", async () => {
    const scope = fork();

    await allSettled(pageConfigSettled, {
      scope,
      params: createBaseConfig({
        modals: {
          "modal-1": { blocks: [], title: "Contact" },
        },
      }),
    });

    expect(getModalWidth(scope.getState($pageConfig), "modal-1")).toBe(DEFAULT_MODAL_WIDTH);

    await allSettled(modalWidthChanged, {
      scope,
      params: { modalId: "modal-1", width: 800 },
    });

    expect(scope.getState($pageConfig).modals["modal-1"]?.width).toBe(800);
    expect(getModalWidth(scope.getState($pageConfig), "modal-1")).toBe(800);
  });
});
