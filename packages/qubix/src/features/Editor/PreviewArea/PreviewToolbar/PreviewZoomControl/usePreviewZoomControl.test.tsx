import { fireEvent } from "@testing-library/dom";
import { render } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { getPreviewFlowFitViewPadding } from "../../PreviewFlowCanvas/usePreviewFlowViewport";

const setViewport = vi.fn();
const getViewport = vi.fn(() => ({ x: 0, y: 0, zoom: 1 }));
const zoomIn = vi.fn();
const zoomOut = vi.fn();
const fitView = vi.fn();

vi.mock("@xyflow/react", () => ({
  useViewport: () => ({ zoom: 1 }),
  useReactFlow: () => ({
    getViewport,
    setViewport,
    fitView,
    zoomIn,
    zoomOut,
  }),
  useStore: (selector: (state: { width: number; height: number }) => unknown) =>
    selector({ width: 800, height: 600 }),
}));

vi.mock("effector-react", () => ({
  useUnit: () => false,
}));

vi.mock("../../../EditorChromeContext", () => ({
  useEditorChrome: () => ({
    activeLeftPanel: "layers" as const,
  }),
}));

import { PreviewZoomControl } from "./PreviewZoomControl";

describe("usePreviewZoomControl shortcuts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("zooms in with cmd/ctrl +", () => {
    render(<PreviewZoomControl />);

    fireEvent.keyDown(document, { key: "+", ctrlKey: true });

    expect(zoomIn).toHaveBeenCalledWith({ duration: 200 });
  });

  it("zooms out with cmd/ctrl -", () => {
    render(<PreviewZoomControl />);

    fireEvent.keyDown(document, { key: "-", ctrlKey: true });

    expect(zoomOut).toHaveBeenCalledWith({ duration: 200 });
  });

  it("resets zoom to 100% with cmd/ctrl 0", () => {
    render(<PreviewZoomControl />);

    fireEvent.keyDown(document, { key: "0", ctrlKey: true });

    expect(setViewport).toHaveBeenCalledWith({
      x: 0,
      y: 0,
      zoom: 1,
    });
  });

  it("fits the canvas with shift 1", () => {
    render(<PreviewZoomControl />);

    fireEvent.keyDown(document, { key: "1", shiftKey: true });

    expect(fitView).toHaveBeenCalledWith({
      padding: getPreviewFlowFitViewPadding(),
      duration: 200,
    });
  });
});
