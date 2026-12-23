import { act, renderHook } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  DocumentContext,
  DisplayContext,
  SessionContext,
  CatalogContext,
  type EmbeddedEnvironment,
} from "../provider/context";
import { useEditor } from "../useEditor";

import { useSession } from "./useSession";

import type { PageConfig } from "../../validation";

const initial = { version: "1", blocks: [], modals: {} } as PageConfig;

function harness() {
  const save = vi.fn().mockResolvedValue(undefined);

  function Wrapper({ children }: { children: ReactNode }) {
    const [pageConfig, onChange] = useState(initial);
    const environment = {
      scope: "test",
      openedModalId: null,
      openModal: vi.fn(),
      closeModal: vi.fn(),
      select: vi.fn(),
      setPreview: vi.fn(),
      setEditing: vi.fn(),
      resolvedCatalog: [],
      pageConfig,
      onChange,
      validateConfig: (data: PageConfig) => ({ success: true, data }),
      persistence: { onSaveDraft: save },
    } as unknown as EmbeddedEnvironment;

    return (
      <DocumentContext.Provider value={{ ...environment, writable: true }}>
        <DisplayContext.Provider value={environment}>
          <SessionContext.Provider value={environment}>
            <CatalogContext.Provider value={environment}>{children}</CatalogContext.Provider>
          </SessionContext.Provider>
        </DisplayContext.Provider>
      </DocumentContext.Provider>
    );
  }

  return { wrapper: Wrapper, save };
}

describe("embedded public controls", () => {
  it("supports autonomous and controlled visibility", () => {
    const { wrapper } = harness();
    const { result } = renderHook(() => useEditor(), { wrapper });

    expect(result.current.active).toBe(false);
    act(() => result.current.openTab("components"));
    expect(result.current.active).toBe(true);
    act(() => result.current.toggle());
    expect(result.current.active).toBe(false);

    const onActiveChange = vi.fn();
    const controlled = renderHook(() => useEditor({ active: false, onActiveChange }), { wrapper });

    act(() => controlled.result.current.open());
    expect(onActiveChange).toHaveBeenCalledWith(true);
    expect(controlled.result.current.active).toBe(false);
  });

  it("groups inline edits and saves the restored value", async () => {
    const { wrapper, save } = harness();
    const { result } = renderHook(() => useSession({}, true, vi.fn()), { wrapper });
    const input = document.createElement("div");

    input.tabIndex = 0;
    input.dataset.inlineInput = "";
    document.body.append(input);
    input.focus();

    for (const version of ["2", "3"]) {
      act(() => {
        result.current.commit({ ...initial, version }, true);
      });
    }

    input.remove();
    act(() => result.current.api.undo());
    expect(result.current.environment.pageConfig.version).toBe("1");
    act(() => result.current.api.redo());
    await act(async () => result.current.api.save());
    expect(save).toHaveBeenCalledWith({ ...initial, version: "3" });
  });
});
