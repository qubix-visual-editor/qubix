import { lazy, Suspense } from "react";
import { registerLocale, ruLauncherMessages, setLocale } from "@qubix-editor/locale";
import { createQubix } from "@qubix-editor/editor/runtime";
import { DemoPage } from "../../shared/DemoPage";
import { pageStorage } from "../../shared/pageStorage";
import {
  appQubixNodesCatalogGroups,
  demoPageConfig,
  type AppQubixNode,
} from "./features/customBlocks";
import { SandboxModalHost } from "./SandboxModalHost";
import "./App.css";

const room = import.meta.env.REALTIME && import.meta.env.VITE_COLLAB_ROOM;
const ROOM = room && room + "-orbita";
const endpoint = import.meta.env.VITE_COLLAB_ENDPOINT;

const Collaboration = lazy(() =>
  import("virtual:realtime").then((m) => ({ default: m.Collaboration })),
);

registerLocale("ru", ruLauncherMessages);
setLocale("ru");

const runtime = createQubix<AppQubixNode>({
  catalogGroups: appQubixNodesCatalogGroups,
  actionNames: ["addToCart", "addToWishlist"],
  loadEditorOptions: () => import("./editorOptions").then((module) => module.options),
  renderModal: (params) => <SandboxModalHost {...params} />,
});

const initial = runtime.validateConfig(demoPageConfig);

const storage = pageStorage<typeof demoPageConfig>(
  "qubix-sandbox-draft-v2-orbita" + (ROOM ? ":" + ROOM : ""),
  "qubix-sandbox-published-v2-orbita" + (ROOM ? ":" + ROOM : ""),
  runtime.validateConfig,
);

export default function App() {
  if (!initial.success) {
    return <p role="alert">Ошибка конфигурации страницы</p>;
  }

  return (
    <DemoPage
      collaboration={
        ROOM
          ? (api) => (
              <Suspense fallback={null}>
                <Collaboration api={api} room={ROOM} endpoint={endpoint} />
              </Suspense>
            )
          : undefined
      }
      canEdit={!new URLSearchParams(window.location.search).has("preview")}
      initial={initial.data}
      storage={storage}
      qubix={runtime}
      className="sandbox-page"
      providerData={{ products: {} }}
    />
  );
}
