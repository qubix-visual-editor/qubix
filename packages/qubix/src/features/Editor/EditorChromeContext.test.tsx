import { act, renderHook } from "@testing-library/react";
import { type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { EditorChromeProvider, useEditorChrome } from "./EditorChromeContext";

function wrapper({ children }: { children: ReactNode }) {
  return <EditorChromeProvider>{children}</EditorChromeProvider>;
}

describe("EditorChromeProvider", () => {
  it("keeps layers open by default and restores layers after config", () => {
    const { result } = renderHook(() => useEditorChrome(), { wrapper });

    expect(result.current.activeLeftPanel).toBe("layers");

    act(() => {
      result.current.togglePanel("config");
    });

    expect(result.current.activeLeftPanel).toBe("config");

    act(() => {
      result.current.closePanel();
    });

    expect(result.current.activeLeftPanel).toBe("layers");
  });

  it("toggles the shortcuts help modal independently from the left panel", () => {
    const { result } = renderHook(() => useEditorChrome(), { wrapper });

    expect(result.current.shortcutsHelpOpen).toBe(false);

    act(() => {
      result.current.toggleShortcutsHelp();
    });

    expect(result.current.shortcutsHelpOpen).toBe(true);
    expect(result.current.activeLeftPanel).toBe("layers");

    act(() => {
      result.current.closeShortcutsHelp();
    });

    expect(result.current.shortcutsHelpOpen).toBe(false);
  });
});
