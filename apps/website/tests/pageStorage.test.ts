import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pageStorage } from "../../shared/pageStorage";

const store = pageStorage<{ version: number }>("draft", "published", (page) =>
  Number.isInteger(page?.version) ? { success: true, data: page } : { success: false },
);
const seed = { version: 1 };
const published = { version: 2 };
const draft = { version: 3 };

describe("demo page storage", () => {
  beforeEach(() => {
    const entries = new Map<string, string>();

    vi.stubGlobal("localStorage", {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => entries.set(key, value),
      removeItem: (key: string) => entries.delete(key),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it("keeps the draft private until published and clears stale drafts", async () => {
    await store.publish(published);
    await store.saveDraft(draft);
    expect(store.published(seed)).toEqual(published);
    expect(store.draft(published)).toEqual(draft);
    await store.publish({ version: 4 });
    expect(store.draft(store.published(seed))).toEqual({ version: 4 });
  });
  it.each(["{", "null", '{"version":"invalid"}'])("ignores unusable JSON %s", (raw) => {
    localStorage.setItem("draft", raw);
    localStorage.setItem("published", raw);
    expect(store.published(seed)).toBe(seed);
    expect(store.draft(published)).toBe(published);
  });
  it("keeps the previous draft if publishing fails", async () => {
    await store.saveDraft(draft);
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw Error("quota");
    });
    await expect(store.publish(published)).rejects.toThrow("quota");
    expect(store.draft(seed)).toEqual(draft);
  });
});
