import { Suspense, lazy } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";

import { DemoModeSwitch } from "./components/DemoModeSwitch";
import { LandingPage } from "./views/LandingPage";

const EditorDemo = lazy(() =>
  import("./views/EditorDemo").then((m) => ({ default: m.EditorDemo })),
);

if (import.meta.env.DEV) {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  window.disablebeforeunload = true;
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <DemoModeSwitch />
              <LandingPage />
            </>
          }
        />
        <Route
          path="/demo"
          element={
            <>
              <DemoModeSwitch />
              <Suspense fallback={null}>
                <EditorDemo />
              </Suspense>
            </>
          }
        />
      </Routes>
    </HashRouter>
  );
}
