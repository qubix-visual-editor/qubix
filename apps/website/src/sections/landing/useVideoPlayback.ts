import { useEffect, useRef, useState } from "react";

import { useInView } from "../../hooks/useInView";

// Sticky cards stay inside the viewport after another card covers them.
function isExposed(video: HTMLVideoElement) {
  const { top, bottom, left, width } = video.getBoundingClientRect();
  const visibleTop = Math.max(0, top);
  const visibleBottom = Math.min(window.innerHeight, bottom);

  if (visibleBottom <= visibleTop) return false;

  const centerX = left + width / 2;
  const centerY = (visibleTop + visibleBottom) / 2;

  return document.elementFromPoint(centerX, centerY) === video;
}

function play(video: HTMLVideoElement) {
  // Autoplay may be blocked. The native play event drives the button state.
  void video.play().catch(() => {});
}

export function useVideoPlayback() {
  const { ref, isVisible: nearby } = useInView<HTMLVideoElement>({
    once: false,
    threshold: 0,
    rootMargin: "160px",
  });
  const [paused, setPaused] = useState(true);
  const preference = useRef<"auto" | "play" | "pause">("auto");

  useEffect(() => {
    const video = ref.current;
    if (!video || !nearby) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const syncPlayback = () => {
      frame = 0;
      const automatic = preference.current === "auto" && !reducedMotion.matches;
      const shouldPlay = preference.current === "play" || automatic;

      if (!shouldPlay || document.hidden || !isExposed(video)) {
        video.pause();
      } else if (video.paused) {
        play(video);
      }
    };

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(syncPlayback);
    }

    video.preload = "metadata";
    scheduleUpdate();

    reducedMotion.addEventListener("change", scheduleUpdate);
    document.addEventListener("visibilitychange", scheduleUpdate);
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("scroll", scheduleUpdate);

    return () => {
      cancelAnimationFrame(frame);
      reducedMotion.removeEventListener("change", scheduleUpdate);
      document.removeEventListener("visibilitychange", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("scroll", scheduleUpdate);
      video.pause();
    };
  }, [nearby, ref]);

  function togglePlayback() {
    const video = ref.current;
    if (!video) return;

    if (video.paused) {
      preference.current = "play";
      play(video);
    } else {
      preference.current = "pause";
      video.pause();
    }
  }

  return {
    ref,
    paused,
    togglePlayback,
    onPlay: () => setPaused(false),
    onPause: () => setPaused(true),
  };
}
