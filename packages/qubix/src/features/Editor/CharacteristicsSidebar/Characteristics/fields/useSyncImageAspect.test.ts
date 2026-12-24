import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSyncImageAspect } from "./useSyncImageAspect";

vi.mock("../../shared/loadImageAspect", () => ({
  loadImageAspect: vi.fn(() => Promise.resolve("896x504")),
}));

describe("useSyncImageAspect", () => {
  it("calls setProp with responsive flag when aspect is synced", async () => {
    const setProp = vi.fn();

    renderHook(() =>
      useSyncImageAspect({
        trackAspect: true,
        responsive: true,
        imageKey: "url",
        rawImageValue: [{ url: "https://example.com/a.png" }],
        setProp,
      }),
    );

    await waitFor(() => {
      expect(setProp).toHaveBeenCalledWith(
        "url",
        { url: "https://example.com/a.png", aspect: "896x504" },
        { responsive: true },
      );
    });
  });

  it("does not call setProp when trackAspect is disabled", async () => {
    const setProp = vi.fn();

    renderHook(() =>
      useSyncImageAspect({
        trackAspect: false,
        responsive: true,
        imageKey: "url",
        rawImageValue: [{ url: "https://example.com/a.png" }],
        setProp,
      }),
    );

    await waitFor(() => {
      expect(setProp).not.toHaveBeenCalled();
    });
  });
});
