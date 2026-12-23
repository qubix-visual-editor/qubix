import { afterEach, describe, expect, it } from "vitest";

import { QUBIX_LAYOUT_VAR_DEFAULTS } from "../qubixLayout";
import { getQubixRootProps } from "../qubixSurface";

const RESET_VARS = [
  "--qubix-padding-top",
  "--qubix-padding-bottom",
  "--qubix-padding-left",
  "--qubix-padding-right",
  "--qubix-max-width",
  "--qubix-height",
] as const;

describe("qubix layout variable defaults", () => {
  it("stores all reset layout variables as initial", () => {
    for (const varName of RESET_VARS) {
      expect(QUBIX_LAYOUT_VAR_DEFAULTS[varName]).toBe("initial");
    }
  });
});

describe("nested qubix-layout-root inheritance", () => {
  let styleElement: HTMLStyleElement | null = null;

  afterEach(() => {
    styleElement?.remove();
    styleElement = null;
    document.body.replaceChildren();
  });

  it("without reset inner container inherits parent max-width", () => {
    styleElement = document.createElement("style");
    styleElement.textContent = `
      .qubix-layout-container {
        max-width: var(--qubix-max-width, 100%);
      }
    `;
    document.head.appendChild(styleElement);

    const outer = document.createElement("div");

    outer.className = "qubix-layout-root";
    outer.style.setProperty("--qubix-max-width", "800px");

    const innerRoot = document.createElement("div");

    innerRoot.className = "qubix-layout-root";

    const innerContainer = document.createElement("div");

    innerContainer.className = "qubix-layout-container";

    innerRoot.appendChild(innerContainer);
    outer.appendChild(innerRoot);
    document.body.appendChild(outer);

    expect(getComputedStyle(innerContainer).maxWidth).toBe("800px");
  });

  it("with reset inner container does not inherit parent max-width", () => {
    styleElement = document.createElement("style");
    styleElement.textContent = `
      .qubix-layout-root {
        ${RESET_VARS.map((varName) => `${varName}: initial;`).join("\n")}
      }
      .qubix-layout-container {
        max-width: var(--qubix-max-width, 100%);
      }
    `;
    document.head.appendChild(styleElement);

    const outer = document.createElement("div");

    outer.className = "qubix-layout-root";
    outer.style.setProperty("--qubix-max-width", "800px");

    const innerRoot = document.createElement("div");

    innerRoot.className = "qubix-layout-root";
    Object.assign(innerRoot.style, getQubixRootProps().style);

    const innerContainer = document.createElement("div");

    innerContainer.className = "qubix-layout-container";

    innerRoot.appendChild(innerContainer);
    outer.appendChild(innerRoot);
    document.body.appendChild(outer);

    expect(getComputedStyle(innerContainer).maxWidth).not.toBe("800px");
  });
});
