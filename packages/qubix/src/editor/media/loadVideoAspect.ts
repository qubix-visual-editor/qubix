export function loadVideoAspect(url: string, signal?: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));

      return;
    }

    const video = document.createElement("video");

    video.preload = "metadata";

    const onAbort = () => {
      cleanup();
      video.removeAttribute("src");
      video.load();
      reject(new DOMException("Aborted", "AbortError"));
    };

    const cleanup = () => {
      video.onloadedmetadata = null;
      video.onerror = null;
      signal?.removeEventListener("abort", onAbort);
    };

    video.onloadedmetadata = () => {
      cleanup();

      if (video.videoWidth === 0 || video.videoHeight === 0) {
        reject(new Error("video_zero_dimensions"));

        return;
      }

      resolve(`${video.videoWidth}x${video.videoHeight}`);
    };

    video.onerror = () => {
      cleanup();
      reject(new Error("video_load_failed"));
    };

    signal?.addEventListener("abort", onAbort);

    video.src = url;
  });
}
