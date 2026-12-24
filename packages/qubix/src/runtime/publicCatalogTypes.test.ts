import { describe, expect, it } from "vitest";

import { type EditorPersistence } from "./publicCatalogTypes";

describe("publicCatalogTypes", () => {
  it("requires uploadFile in editor persistence contract", () => {
    // @ts-expect-error uploadFile is required in EditorPersistence
    const invalid: EditorPersistence = { getConfig: async () => null };
    expect(invalid).toBeTruthy();
  });
});
