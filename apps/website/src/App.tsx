import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import { LandingPage } from "./views/LandingPage";

if (import.meta.env.DEV) {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  window.disablebeforeunload = true;
}

function HashSectionScroll() {
  const location = useLocation();

  useEffect(() => {
    const id = decodeURIComponent(location.pathname.replace(/^\//, ""));
    if (!id) return;

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname]);

  return null;
}

export default function App() {
  const landing = <LandingPage canEdit={import.meta.env.VITE_DEMO_EDITABLE !== "false"} />;

  return (
    <HashRouter>
      <HashSectionScroll />
      <Routes>
        <Route path="/demo" element={<Navigate to="/" replace />} />
        <Route path="*" element={landing} />
      </Routes>
    </HashRouter>
  );
}
