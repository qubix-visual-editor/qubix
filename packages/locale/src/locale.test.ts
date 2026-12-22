import { beforeEach, describe, expect, it } from "vitest";

import { en } from "./en";
import { __resetLocaleRegistry, getLocale, registerLocale, setLocale } from "./registry";
import { t } from "./t";

describe("@qubix-editor/locale", () => {
  beforeEach(() => {
    __resetLocaleRegistry({
      locales: new Map([["en", en]]),
      current: "en",
    });
  });

  it("defaults to en", () => {
    expect(getLocale()).toBe("en");
    expect(t("embedded.save")).toBe("Save draft");
  });

  it("registers and activates a locale", () => {
    registerLocale("ru", {
      "embedded.save": "Сохранить черновик",
    });
    setLocale("ru");
    expect(getLocale()).toBe("ru");
    expect(t("embedded.save")).toBe("Сохранить черновик");
  });

  it("throws when setting an unregistered locale", () => {
    expect(() => setLocale("de")).toThrow(/not registered/);
  });

  it("falls back to en for missing keys", () => {
    registerLocale("ru", {
      "embedded.save": "Сохранить черновик",
    });
    setLocale("ru");
    expect(t("embedded.publish")).toBe("Publish");
  });

  it("interpolates params", () => {
    expect(t("context.confirmDelete", { title: "Promo" })).toBe("Delete modal «Promo»?");
    expect(t("embedded.selectedCount", { count: 2 })).toBe("2 selected");
  });
});
