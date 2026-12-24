import { useEffect, useState } from "react";

const DESKTOP_MIN = "(min-width: 1025px)";

function getViewportDevice(): "mobile" | "desktop" {
  if (typeof window === "undefined") {
    return "mobile";
  }

  return window.matchMedia(DESKTOP_MIN).matches ? "desktop" : "mobile";
}

export function useViewportDevice(): "mobile" | "desktop" {
  const [device, setDevice] = useState<"mobile" | "desktop">(getViewportDevice);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MIN);
    const onChange = () => setDevice(mq.matches ? "desktop" : "mobile");

    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return device;
}
