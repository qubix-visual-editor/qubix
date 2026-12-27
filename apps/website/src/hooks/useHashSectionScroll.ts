import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function useHashSectionScroll() {
  const { pathname } = useLocation();

  useEffect(() => {
    const id = decodeURIComponent(pathname.replace(/^\//, ""));

    if (!id) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "start",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname]);
}
