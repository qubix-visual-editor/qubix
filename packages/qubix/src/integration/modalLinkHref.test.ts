import { describe, expect, it } from "vitest";

import { parseActionNameFromHref, parseModalIdFromHref } from "./modalLinkHref";

describe("modalLinkHref", () => {
  it("parses modal id from modal:// href", () => {
    expect(parseModalIdFromHref("modal://promo")).toBe("promo");
    expect(parseModalIdFromHref("  MODAL://promo  ")).toBe("promo");
  });

  it("parses action name from action:// href", () => {
    expect(parseActionNameFromHref("action://openModal")).toBe("openModal");
    expect(parseActionNameFromHref("  ACTION://openModal  ")).toBe("openModal");
  });

  it("returns undefined for non matching href", () => {
    expect(parseModalIdFromHref("https://example.com")).toBeUndefined();
    expect(parseActionNameFromHref("mailto:test@example.com")).toBeUndefined();
  });
});
