import { fireEvent, screen } from "@testing-library/dom";
import { render } from "@testing-library/react";
import { type Node, type NodeProps } from "@xyflow/react";
import { fork } from "effector";
import { Provider } from "effector-react";
import { describe, expect, it, vi } from "vitest";

import { $mode } from "../../models";

import { PreviewCanvasDataContext, type PreviewCanvasData } from "./PreviewCanvasDataContext";
import { PreviewPageNode, type PreviewPageNodeData } from "./PreviewPageNode";
import { PreviewWidthContext, type PreviewWidthContextValue } from "./PreviewWidthContext";
import { DEFAULT_PREVIEW_WIDTHS, getPreviewNodeShellWidth } from "./previewWidthOptions";

vi.mock("../PreviewBlocksContent", () => ({
  PreviewBlocksContent: () => null,
}));

const baseCanvasData: PreviewCanvasData = {
  blocks: [],
  previewEnabled: false,
};

const basePreviewWidthData: PreviewWidthContextValue = {
  previewWidths: DEFAULT_PREVIEW_WIDTHS,
  changePreviewWidth: vi.fn(),
};

type PreviewPageNodeType = Node<PreviewPageNodeData, "previewPage">;

function createPreviewPageNodeProps(
  mode: "desktop" | "mobile",
  id = `page-${mode}`,
): NodeProps<PreviewPageNodeType> {
  return {
    id,
    type: "previewPage",
    data: { mode },
    selected: false,
    dragging: false,
    zIndex: 0,
    isConnectable: false,
    positionAbsoluteX: 0,
    positionAbsoluteY: 0,
    selectable: false,
    deletable: false,
    draggable: false,
  };
}

function renderPreviewPageNode(
  mode: "desktop" | "mobile",
  {
    canvasData = baseCanvasData,
    previewWidthData = basePreviewWidthData,
    scope = fork(),
  }: {
    canvasData?: PreviewCanvasData;
    previewWidthData?: PreviewWidthContextValue;
    scope?: ReturnType<typeof fork>;
  } = {},
) {
  render(
    <Provider value={scope}>
      <PreviewWidthContext.Provider value={previewWidthData}>
        <PreviewCanvasDataContext.Provider value={canvasData}>
          <PreviewPageNode {...createPreviewPageNodeProps(mode)} />
        </PreviewCanvasDataContext.Provider>
      </PreviewWidthContext.Provider>
    </Provider>,
  );

  return scope;
}

describe("PreviewPageNode", () => {
  it("does not switch preview mode when preview width changes", () => {
    const changePreviewWidth = vi.fn();
    const scope = renderPreviewPageNode("mobile", {
      previewWidthData: { ...basePreviewWidthData, changePreviewWidth },
    });

    expect(scope.getState($mode)).toBe("desktop");

    changePreviewWidth("mobile", 430);

    expect(scope.getState($mode)).toBe("desktop");
    expect(changePreviewWidth).toHaveBeenCalledWith("mobile", 430);
  });

  it("marks the active device header with aria-pressed", () => {
    const scope = fork({ values: [[$mode, "mobile"]] });

    render(
      <Provider value={scope}>
        <PreviewWidthContext.Provider value={basePreviewWidthData}>
          <PreviewCanvasDataContext.Provider value={baseCanvasData}>
            <PreviewPageNode {...createPreviewPageNodeProps("mobile")} />
            <PreviewPageNode {...createPreviewPageNodeProps("desktop")} />
          </PreviewCanvasDataContext.Provider>
        </PreviewWidthContext.Provider>
      </Provider>,
    );

    expect(
      screen.getByRole("button", { name: "iPhone SE (375)" }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(screen.getByRole("button", { name: "Desktop view" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });

  it("renders a drag handle in the header", () => {
    renderPreviewPageNode("desktop");

    expect(screen.getByRole("button", { name: "Drag viewport" })).toBeTruthy();
    expect(document.querySelector(".preview-page-drag-handle")).toBeTruthy();
  });

  it("switches mode when clicking the preview canvas", () => {
    const scope = renderPreviewPageNode("mobile");

    const canvas = document.querySelector('[data-preview-device="mobile"]');
    expect(canvas).toBeTruthy();

    fireEvent.mouseDown(canvas!);

    expect(scope.getState($mode)).toBe("mobile");
  });

  it("switches mode when clicking the mode button", () => {
    const scope = renderPreviewPageNode("mobile");

    fireEvent.mouseDown(screen.getByRole("button", { name: "iPhone SE (375)" }));

    expect(scope.getState($mode)).toBe("mobile");
  });

  it("keeps the react-flow node shell at the max width for the mode", () => {
    renderPreviewPageNode("mobile", {
      previewWidthData: {
        ...basePreviewWidthData,
        previewWidths: { mobile: 375, desktop: 1024 },
      },
    });

    const shell = document.querySelector('[data-preview-device="mobile"]')?.parentElement
      ?.parentElement;

    expect(shell).toHaveStyle({
      minWidth: `${getPreviewNodeShellWidth("mobile")}px`,
      maxWidth: `${getPreviewNodeShellWidth("mobile")}px`,
    });
  });

  it("sizes the canvas shell to the selected preview width", () => {
    renderPreviewPageNode("mobile", {
      previewWidthData: {
        ...basePreviewWidthData,
        previewWidths: { mobile: 430, desktop: 1024 },
      },
    });

    const viewport = document.querySelector('[data-preview-device="mobile"]');
    const contentColumn = viewport?.parentElement;

    expect(contentColumn).toHaveStyle({ minWidth: "430px", maxWidth: "430px" });
    expect(viewport).not.toHaveAttribute("style");
  });
});
