import { setLocale } from "@qubix-editor/locale";
import "@qubix-editor/locale/ru";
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

setLocale("ru");

const runtime = createQubix<AppQubixNode>({
  catalogGroups: appQubixNodesCatalogGroups,
  actionNames: ["addToCart", "addToWishlist"],
  loadEditorOptions: () => import("./editorOptions").then((module) => module.options),
  renderModal: (params) => <SandboxModalHost {...params} />,
});

const initial = runtime.validateConfig(demoPageConfig);

const storage = pageStorage<typeof demoPageConfig>(
  "qubix-sandbox-draft-v2",
  "qubix-sandbox-published-v2",
  runtime.validateConfig,
);

export default function App() {
  if (!initial.success) return <p role="alert">Ошибка конфигурации страницы</p>;

  return (
    <DemoPage
      canEdit
      initial={initial.data}
      storage={storage}
      mode="desktop"
      qubix={runtime}
      className="sandbox-page"
      providerData={{ products: {} }}
    />
  );
}
