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
    expect(t("persistence.save")).toBe("Save");
  });

  it("registers and activates a locale", () => {
    registerLocale("ru", {
      "persistence.save": "Сохранить",
    });
    setLocale("ru");
    expect(getLocale()).toBe("ru");
    expect(t("persistence.save")).toBe("Сохранить");
  });

  it("throws when setting an unregistered locale", () => {
    expect(() => setLocale("de")).toThrow(/not registered/);
  });

  it("falls back to en for missing keys", () => {
    registerLocale("ru", {
      "persistence.save": "Сохранить",
    });
    setLocale("ru");
    expect(t("persistence.publish")).toBe("Publish");
  });

  it("interpolates params", () => {
    expect(t("context.confirmDelete", { title: "Promo" })).toBe("Delete modal «Promo»?");
    expect(t("preview.zoomAria", { percent: 150 })).toBe("Zoom 150%");
  });
});
