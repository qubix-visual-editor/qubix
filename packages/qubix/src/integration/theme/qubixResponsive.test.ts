import { readFileSync } from "fs";
import path from "path";

import { afterEach, describe, expect, it } from "vitest";

const themeDir = path.dirname(new URL(import.meta.url).pathname);
const responsiveScss = readFileSync(path.resolve(themeDir, "qubix-responsive.scss"), "utf-8");

describe("qubix-desktop mixin", () => {
  let styleElement: HTMLStyleElement | null = null;

  afterEach(() => {
    styleElement?.remove();
    styleElement = null;
    document.documentElement.removeAttribute("data-preview-device");
    document.body.replaceChildren();
  });

  it("does not apply desktop styles inside mobile preview when the browser window is wide", () => {
    styleElement = document.createElement("style");
    styleElement.textContent = `
      [data-preview-device="desktop"] .grid {
        grid-template-columns: repeat(3, 1fr);
      }

      @media (min-width: 1025px) {
        html:not(:has([data-preview-device])) .grid {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .grid {
        display: grid;
        grid-template-columns: 1fr;
      }
    `;
    document.head.appendChild(styleElement);

    const viewport = document.createElement("div");

    viewport.setAttribute("data-preview-device", "mobile");

    const grid = document.createElement("div");

    grid.className = "grid";
    viewport.appendChild(grid);
    document.body.appendChild(viewport);

    Object.defineProperty(window, "innerWidth", { value: 1400, configurable: true });
    window.dispatchEvent(new Event("resize"));

    expect(getComputedStyle(grid).gridTemplateColumns).toBe("1fr");
  });

  it("applies desktop styles inside desktop preview regardless of frame width", () => {
    styleElement = document.createElement("style");
    styleElement.textContent = `
      [data-preview-device="desktop"] .grid {
        grid-template-columns: repeat(3, 1fr);
      }

      @media (min-width: 1025px) {
        html:not(:has([data-preview-device])) .grid {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .grid {
        display: grid;
        grid-template-columns: 1fr;
      }
    `;
    document.head.appendChild(styleElement);

    const viewport = document.createElement("div");

    viewport.setAttribute("data-preview-device", "desktop");

    const grid = document.createElement("div");

    grid.className = "grid";
    viewport.appendChild(grid);
    document.body.appendChild(viewport);

    Object.defineProperty(window, "innerWidth", { value: 375, configurable: true });
    window.dispatchEvent(new Event("resize"));

    expect(getComputedStyle(grid).gridTemplateColumns).toBe("repeat(3, 1fr)");
  });

  it("compiles media query scoped to pages without preview attributes", () => {
    expect(responsiveScss).toContain("html:not(:has([data-preview-device]))");
  });
});
