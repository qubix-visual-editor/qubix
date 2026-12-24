import { fireEvent, screen } from "@testing-library/dom";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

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

describe("PreviewZoomControl", () => {
  it("renders current zoom percentage", () => {
    render(<PreviewZoomControl />);

    expect(screen.getByRole("button", { name: "Zoom 100%" })).toBeTruthy();
  });

  it("sets zoom centered on the viewport when a preset is selected", async () => {
    render(<PreviewZoomControl />);

    fireEvent.click(screen.getByRole("button", { name: "Zoom 100%" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /50%/ }));

    expect(setViewport).toHaveBeenCalledWith({
      x: 200,
      y: 150,
      zoom: 0.5,
    });
  });

  it("marks the active preset with a check icon", () => {
    render(<PreviewZoomControl />);

    fireEvent.click(screen.getByRole("button", { name: "Zoom 100%" }));

    const activePreset = screen.getByRole("menuitem", { name: /100%/ });

    expect(activePreset.querySelector("svg")).toBeTruthy();
  });

  it("zooms in from the menu action", () => {
    render(<PreviewZoomControl />);

    fireEvent.click(screen.getByRole("button", { name: "Zoom 100%" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Zoom in/ }));

    expect(zoomIn).toHaveBeenCalledWith({ duration: 200 });
  });

  it("fits the canvas from the menu action", () => {
    render(<PreviewZoomControl />);

    fireEvent.click(screen.getByRole("button", { name: "Zoom 100%" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Zoom to fit/ }));

    expect(fitView).toHaveBeenCalledWith({
      padding: getPreviewFlowFitViewPadding(),
      duration: 200,
    });
  });
});
