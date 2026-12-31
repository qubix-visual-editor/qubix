export function loadImageAspect(url: string, signal?: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));

      return;
    }

    const img = new Image();

    img.decoding = "async";

    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
      signal?.removeEventListener("abort", onAbort);
    };

    const onAbort = () => {
      cleanup();
      img.src = "";
      reject(new DOMException("Aborted", "AbortError"));
    };

    img.onload = () => {
      cleanup();

      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        reject(new Error("image_zero_dimensions"));

        return;
      }

      resolve(`${img.naturalWidth}x${img.naturalHeight}`);
    };

    img.onerror = () => {
      cleanup();
      reject(new Error("image_load_failed"));
    };

    signal?.addEventListener("abort", onAbort);
    img.src = url;
  });
}
