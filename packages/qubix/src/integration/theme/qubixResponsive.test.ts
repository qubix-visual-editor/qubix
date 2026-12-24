import { readFileSync } from "fs";
import path from "path";

import { describe, expect, it } from "vitest";

import { deviceFromWidth } from "../qubixContainer";

const themeDir = path.dirname(new URL(import.meta.url).pathname);
const responsiveScss = readFileSync(path.resolve(themeDir, "qubix-responsive.scss"), "utf-8");

describe("qubix-desktop mixin", () => {
  it("compiles a named container query instead of preview attributes or viewport media", () => {
    expect(responsiveScss).toContain("@container qubix");
    expect(responsiveScss).toContain("$qubix-breakpoint-desktop-min");
    expect(responsiveScss).not.toContain("data-preview-device");
    expect(responsiveScss).not.toContain("html:not(:has([data-preview-device]))");
  });

  it("treats 1024px as mobile and 1025px as desktop", () => {
    expect(deviceFromWidth(1024)).toBe("mobile");
    expect(deviceFromWidth(1025)).toBe("desktop");
  });
});
