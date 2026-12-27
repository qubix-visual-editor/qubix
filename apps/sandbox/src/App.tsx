import { lazy, Suspense } from "react";
import { registerLocale, ruLauncherMessages, setLocale } from "@qubix-editor/locale";
import { createQubix, type QubixEditorProps } from "@qubix-editor/editor/runtime";
import { DemoPage } from "../../shared/DemoPage";
import { pageStorage } from "../../shared/pageStorage";
import {
  appQubixNodesCatalogGroups,
  demoPageConfig,
  type AppQubixNode,
} from "./features/customBlocks";
import { SandboxModalHost } from "./SandboxModalHost";
import "./App.css";

type Api = Parameters<NonNullable<QubixEditorProps["collaboration"]>>[0];
type Client = React.ComponentType<{ api: Api; room: string; endpoint?: string }>;

const [loadClient] = import.meta.env.REALTIME
  ? Object.values(
      import.meta.glob<Client>("../../../packages/realtime-client/src/index.ts", {
        import: "Collaboration",
      }),
    )
  : [];
const Collaboration = loadClient ? lazy(async () => ({ default: await loadClient() })) : null;

const ROOM = "/";
const endpoint = import.meta.env.VITE_COLLAB_ENDPOINT;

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
  "qubix-sandbox-draft-v2-orbita" + (Collaboration ? ":" + ROOM : ""),
  "qubix-sandbox-published-v2-orbita" + (Collaboration ? ":" + ROOM : ""),
  runtime.validateConfig,
);

export default function App() {
  if (!initial.success) {
    return <p role="alert">Ошибка конфигурации страницы</p>;
  }

  return (
    <DemoPage
      collaboration={
        Collaboration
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
