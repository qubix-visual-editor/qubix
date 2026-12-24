import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QubixProvider } from "@/integration";
import { useDevice } from "@/integration/useQubix";

import { PreviewViewport } from "./PreviewDeviceContext";

function DeviceProbe({ testId }: { testId: string }) {
  const device = useDevice();

  return <span data-testid={testId}>{device}</span>;
}

describe("PreviewViewport", () => {
  it("scopes useDevice() to each viewport mode independently of QubixProvider device", () => {
    render(
      <QubixProvider data={{}} device="desktop" previewEnabled={false}>
        <PreviewViewport mode="desktop">
          <DeviceProbe testId="desktop-device" />
        </PreviewViewport>
        <PreviewViewport mode="mobile">
          <DeviceProbe testId="mobile-device" />
        </PreviewViewport>
      </QubixProvider>,
    );

    expect(screen.getByTestId("desktop-device")).toHaveTextContent("desktop");
    expect(screen.getByTestId("mobile-device")).toHaveTextContent("mobile");
  });
});
