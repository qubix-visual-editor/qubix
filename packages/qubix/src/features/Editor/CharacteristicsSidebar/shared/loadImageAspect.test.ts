import { afterEach, describe, expect, it } from "vitest";

import { loadImageAspect } from "./loadImageAspect";

describe("loadImageAspect", () => {
  const originalImage = globalThis.Image;

  afterEach(() => {
    globalThis.Image = originalImage;
  });

  it("resolves width and height as WxH string", async () => {
    let loadedSrc = "";

    class MockImage {
      naturalWidth = 896;
      naturalHeight = 504;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(url: string) {
        loadedSrc = url;
        this.onload?.();
      }
    }

    globalThis.Image = MockImage as unknown as typeof Image;

    await expect(loadImageAspect("https://example.com/image.png")).resolves.toBe("896x504");
    expect(loadedSrc).toBe("https://example.com/image.png");
  });

  it("loads image with existing query params unchanged", async () => {
    let loadedSrc = "";

    class MockImage {
      naturalWidth = 100;
      naturalHeight = 100;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(url: string) {
        loadedSrc = url;
        this.onload?.();
      }
    }

    globalThis.Image = MockImage as unknown as typeof Image;

    await loadImageAspect("https://example.com/image.png?foo=1");
    expect(loadedSrc).toBe("https://example.com/image.png?foo=1");
  });

  it("loads data urls unchanged", async () => {
    let loadedSrc = "";

    class MockImage {
      naturalWidth = 1;
      naturalHeight = 1;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(url: string) {
        loadedSrc = url;
        this.onload?.();
      }
    }

    globalThis.Image = MockImage as unknown as typeof Image;

    const dataUrl = "data:image/png;base64,abc";
    await loadImageAspect(dataUrl);
    expect(loadedSrc).toBe(dataUrl);
  });

  it("rejects when image fails to load", async () => {
    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(_url: string) {
        this.onerror?.();
      }
    }

    globalThis.Image = MockImage as unknown as typeof Image;

    await expect(loadImageAspect("https://example.com/broken.png")).rejects.toThrow(
      "image_load_failed",
    );
  });

  it("rejects when image has zero dimensions", async () => {
    class MockImage {
      naturalWidth = 0;
      naturalHeight = 0;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(_url: string) {
        this.onload?.();
      }
    }

    globalThis.Image = MockImage as unknown as typeof Image;

    await expect(loadImageAspect("https://example.com/empty.png")).rejects.toThrow(
      "image_zero_dimensions",
    );
  });

  it("rejects with AbortError when signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      loadImageAspect("https://example.com/image.png", controller.signal),
    ).rejects.toMatchObject({ name: "AbortError" });
  });

  it("rejects with AbortError when signal aborts during load", async () => {
    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      decoding = "async";

      set src(_url: string) {
        // Never resolves — abort should cancel.
      }
    }

    globalThis.Image = MockImage as unknown as typeof Image;

    const controller = new AbortController();
    const promise = loadImageAspect("https://example.com/image.png", controller.signal);

    controller.abort();

    await expect(promise).rejects.toMatchObject({ name: "AbortError" });
  });
});
