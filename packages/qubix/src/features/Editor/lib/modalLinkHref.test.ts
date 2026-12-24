import { describe, expect, it } from "vitest";

import { parseActionNameFromHref, parseModalIdFromHref } from "./modalLinkHref";

describe("modalLinkHref", () => {
  it("parses modal id from modal:// href", () => {
    expect(parseModalIdFromHref("modal://delivery-conditions")).toBe("delivery-conditions");
    expect(parseModalIdFromHref("  MODAL://delivery-conditions  ")).toBe("delivery-conditions");
  });

  it("parses encoded modal id from editor prefix", () => {
    expect(parseModalIdFromHref("#editor-modal:delivery%20conditions")).toBe("delivery conditions");
  });

  it("parses encoded modal id from about:blank editor prefix", () => {
    expect(parseModalIdFromHref("about:blank#editor-modal:delivery%20conditions")).toBe(
      "delivery conditions",
    );
  });

  it("returns empty string for regular links", () => {
    expect(parseModalIdFromHref("https://example.com")).toBe("");
  });

  it("parses action name from action:// href", () => {
    expect(parseActionNameFromHref("action://openModal")).toBe("openModal");
    expect(parseActionNameFromHref(" https://example.com ")).toBe("");
  });
});
