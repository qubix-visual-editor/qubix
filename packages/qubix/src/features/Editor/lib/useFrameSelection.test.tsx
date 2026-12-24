import { fireEvent, render, screen } from "@testing-library/react";
import { fork } from "effector";
import { Provider } from "effector-react";
import { describe, expect, it } from "vitest";

import { EditorChromeProvider } from "../EditorChromeContext";
import { $mode, $previewEnabled, $selectedFrames } from "../models";
import { PreviewViewport } from "../PreviewArea/PreviewFlowCanvas/PreviewDeviceContext";

import { useFrameSelection } from "./useFrameSelection";

function FrameSelectButton({ frameId, blockType }: { frameId: string; blockType: string }) {
  const { handleSelect } = useFrameSelection(frameId, blockType);

  return (
    <button type="button" onClick={handleSelect}>
      Select
    </button>
  );
}

function SoleSelectionProbe({ frameId, blockType }: { frameId: string; blockType: string }) {
  const { isSelected, isSoleSelection } = useFrameSelection(frameId, blockType);

  return (
    <div
      data-testid="selection-probe"
      data-selected={String(isSelected)}
      data-sole={String(isSoleSelection)}
    />
  );
}

describe("useFrameSelection", () => {
  it("switches $mode to the viewport device when selecting a block", () => {
    const scope = fork({
      values: [
        [$mode, "desktop"],
        [$previewEnabled, false],
      ],
    });

    render(
      <Provider value={scope}>
        <EditorChromeProvider>
          <PreviewViewport mode="mobile">
            <FrameSelectButton frameId="block-1" blockType="text" />
          </PreviewViewport>
        </EditorChromeProvider>
      </Provider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Select" }));

    expect(scope.getState($mode)).toBe("mobile");
  });

  it("reports isSoleSelection only when exactly one frame is selected", () => {
    const soleScope = fork({
      values: [[$selectedFrames, { "block-1": "text" }]],
    });

    const { unmount } = render(
      <Provider value={soleScope}>
        <EditorChromeProvider>
          <SoleSelectionProbe frameId="block-1" blockType="text" />
        </EditorChromeProvider>
      </Provider>,
    );

    const soleProbe = screen.getByTestId("selection-probe");
    expect(soleProbe).toHaveAttribute("data-selected", "true");
    expect(soleProbe).toHaveAttribute("data-sole", "true");
    unmount();

    const multiScope = fork({
      values: [[$selectedFrames, { "block-1": "text", "block-2": "box" }]],
    });

    render(
      <Provider value={multiScope}>
        <EditorChromeProvider>
          <SoleSelectionProbe frameId="block-1" blockType="text" />
        </EditorChromeProvider>
      </Provider>,
    );

    const multiProbe = screen.getByTestId("selection-probe");
    expect(multiProbe).toHaveAttribute("data-selected", "true");
    expect(multiProbe).toHaveAttribute("data-sole", "false");
  });
});
