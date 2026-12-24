import { describe, expect, it } from "vitest";

import { getQubixRootProps } from "./qubixSurface";

describe("getQubixRootProps", () => {
  it("returns all layout vars with initial defaults", () => {
    expect(getQubixRootProps().style).toEqual({
      "--qubix-padding-top": "initial",
      "--qubix-padding-bottom": "initial",
      "--qubix-padding-left": "initial",
      "--qubix-padding-right": "initial",
      "--qubix-max-width": "initial",
      "--qubix-height": "initial",
    });
  });

  it("overrides defaults with layout values", () => {
    const rootProps = getQubixRootProps(
      {
        alignment: "center",
        paddingTop: "24",
        paddingBottom: "12",
        paddingLeft: "8",
        paddingRight: "16",
        maxWidth: 1200,
        height: 420,
      },
      { type: "docTestBlock" },
    );

    expect(rootProps.style).toMatchObject({
      "--qubix-padding-top": "24px",
      "--qubix-padding-bottom": "12px",
      "--qubix-padding-left": "8px",
      "--qubix-padding-right": "16px",
      "--qubix-max-width": "1200px",
      "--qubix-height": "420px",
    });
  });
});
