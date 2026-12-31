import { useEffect, useRef, useState } from "react";

// Sticky cards still intersect the viewport when another card covers them.
function visibleHeight(video: HTMLVideoElement) {
  const rect = video.getBoundingClientRect();
  const top = Math.max(0, rect.top);
  const bottom = Math.min(innerHeight, rect.bottom);

  if (bottom <= top) return 0;

  const hit = document.elementFromPoint(rect.left + rect.width / 2, (top + bottom) / 2);

  return hit === video ? bottom - top : 0;
}

function createPlayback() {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const nearby = new Set<HTMLVideoElement>();
  const paused = new WeakSet<HTMLVideoElement>();

  let active: HTMLVideoElement | null = null;
  let manual: HTMLVideoElement | null = null;
  let count = 0;

  function activate(video: HTMLVideoElement | null) {
    if (active === video && !video?.paused) return;

    active?.pause();
    active = video;
    // Autoplay may be blocked. Native events drive the button state.
    void video?.play().catch(() => {});
  }

  function sync() {
    if (document.hidden) return activate(null);

    if (manual && visibleHeight(manual)) return activate(manual);

    manual = null;

    if (motion.matches) return activate(null);

    let next: HTMLVideoElement | null = null;
    let height = 0;

    for (const video of nearby) {
      const visible = visibleHeight(video);

      if (visible > height) {
        next = video;
        height = visible;
      }
    }

    activate(next && !paused.has(next) ? next : null);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;

        if (entry.isIntersecting) {
          video.preload = "metadata";
          nearby.add(video);
        } else {
          nearby.delete(video);
        }
      }

      sync();
    },
    { rootMargin: "160px" },
  );
  const listeners = new AbortController();
  const { signal } = listeners;

  motion.addEventListener("change", sync, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  window.addEventListener("resize", sync, { signal });
  window.addEventListener("scroll", sync, { signal });

  function observe(video: HTMLVideoElement) {
    count++;
    observer.observe(video);

    return () => {
      observer.unobserve(video);
      nearby.delete(video);

      if (manual === video) manual = null;

      if (active === video) activate(null);

      count--;

      if (count > 0) return sync();

      observer.disconnect();
      listeners.abort();
      playback = null;
    };
  }

  function toggle(video: HTMLVideoElement) {
    if (video.paused) {
      paused.delete(video);
      manual = video;
    } else {
      paused.add(video);
      manual = null;
    }

    activate(manual);
  }

  return { observe, toggle };
}

let playback: ReturnType<typeof createPlayback> | null = null;

export function useVideoPlayback() {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    if (!ref.current) return;

    playback ??= createPlayback();

    return playback.observe(ref.current);
  }, []);

  return {
    ref,
    paused,
    togglePlayback: () => {
      if (ref.current) playback?.toggle(ref.current);
    },
    onPlay: () => setPaused(false),
    onPause: () => setPaused(true),
  };
}
