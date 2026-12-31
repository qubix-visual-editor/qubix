import { ArrowUp, ArrowUpRight, Orbit as Logo } from "lucide-react";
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

const ROOM = "/";
const endpoint = import.meta.env.VITE_COLLAB_ENDPOINT;
const Collaboration = endpoint
  ? lazy(async () => ({ default: (await import("@qubix-editor/realtime-client")).Collaboration }))
  : null;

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
    <>
      <div className="orbit-cover" id="orbit-top">
        <header>
          <strong>
            <Logo size={36} strokeWidth={2.2} />
            Орбита
          </strong>
          <nav>
            <a href="#flights">Расписание</a>
            <a href="#quiz">
              Куда лететь? <ArrowUpRight size={17} />
            </a>
          </nav>
        </header>
      </div>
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
      <footer className="orbit-footer">
        <span>
          <Logo aria-hidden="true" size={24} /> Орбита
        </span>
        <a href="#orbit-top">
          Наверх <ArrowUp aria-hidden="true" size={18} />
        </a>
      </footer>
    </>
  );
}
