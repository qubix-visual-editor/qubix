import { describe, expect, it } from "vitest";

import { isValidLinkHref } from "./isValidLinkHref";

describe("isValidLinkHref", () => {
  it("allows empty values", () => {
    expect(isValidLinkHref("")).toBe(true);
    expect(isValidLinkHref("   ")).toBe(true);
  });

  it("allows only known href prefixes", () => {
    expect(isValidLinkHref("https://github.com/dmitryshelomanov/qubix-editor")).toBe(true);
    expect(isValidLinkHref("http://example.com")).toBe(true);
    expect(isValidLinkHref("//cdn.example.com/a.js")).toBe(true);
    expect(isValidLinkHref("/demo")).toBe(true);
    expect(isValidLinkHref("#workflow")).toBe(true);
    expect(isValidLinkHref("mailto:hello@example.com")).toBe(true);
    expect(isValidLinkHref("tel:+123456")).toBe(true);
  });

  it("rejects everything else", () => {
    expect(isValidLinkHref("hello")).toBe(false);
    expect(isValidLinkHref("not a link")).toBe(false);
    expect(isValidLinkHref("example.com")).toBe(false);
    expect(isValidLinkHref("./about")).toBe(false);
    expect(isValidLinkHref("../parent")).toBe(false);
    expect(isValidLinkHref("?utm=1")).toBe(false);
    expect(isValidLinkHref("modal://promo")).toBe(false);
    expect(isValidLinkHref("action://openModal")).toBe(false);
    expect(isValidLinkHref("localhost:3000")).toBe(false);
  });
});
