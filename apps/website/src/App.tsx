import { HashRouter, MemoryRouter, Navigate, useLocation } from "react-router-dom";

import { useHashSectionScroll } from "./hooks/useHashSectionScroll";
import { LandingPage } from "./views/LandingPage";

if (import.meta.env.DEV) {
  Object.assign(window, { disablebeforeunload: true });
}

function LandingRoutes() {
  useHashSectionScroll();

  const { pathname } = useLocation();
  const canEdit = import.meta.env.VITE_DEMO_EDITABLE !== "false";

  return (
    <>
      <LandingPage canEdit={canEdit} />
      {pathname === "/demo" && <Navigate to="/" replace />}
    </>
  );
}

export default function App() {
  const Router = import.meta.env.SSR ? MemoryRouter : HashRouter;

  return (
    <Router>
      <LandingRoutes />
    </Router>
  );
}
