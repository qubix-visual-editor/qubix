import { createEditorFromCatalog } from "@qubix-editor/editor/editor";
import type { CreateEditorFromCatalogParams } from "@qubix-editor/editor/editor";
import { setLocale } from "@qubix-editor/locale";
import "@qubix-editor/locale/ru";
import { createQubixNodeFactory } from "@qubix-editor/editor/runtime";

import {
  appQubixNodesCatalogGroups,
  customQubixNodesCatalog,
  demoPageConfig,
  type AppQubixNode,
} from "./features/customBlocks";

import "./App.css";

setLocale("ru");

const createCustomQubixNode = createQubixNodeFactory(customQubixNodesCatalog);

const appTemplates = [
  {
    id: "landing-sections",
    title: "Landing sections",
    description: "Feature grid + promo + footer",
    kind: "section",
    blocks: [
      createCustomQubixNode("docFeatureGridSection"),
      createCustomQubixNode("docSplitFeatureSection"),
      createCustomQubixNode("docPricingSection"),
    ],
  },
  {
    id: "landing-page",
    title: "Landing page",
    description: "Complete hero-to-footer starter page",
    kind: "page",
    blocks: [
      createCustomQubixNode("docHeroSection"),
      createCustomQubixNode("docFeatureGridSection"),
      createCustomQubixNode("docSplitFeatureSection"),
      createCustomQubixNode("docPricingSection"),
    ],
  },
] satisfies NonNullable<CreateEditorFromCatalogParams<AppQubixNode>["templates"]>;

const { renderEditor: renderDocEditor, validateConfig: validateDocEditorConfig } =
  createEditorFromCatalog<AppQubixNode>({
    catalogGroups: appQubixNodesCatalogGroups,
    actionNames: ["addToCart", "addToWishlist"],
    providerData: {
      products: {},
    },
    templates: appTemplates,
  });

const docValidationResult = validateDocEditorConfig(demoPageConfig);

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
window.disablebeforeunload = true;

function App() {
  if (!docValidationResult.success) {
    return null;
  }

  const editor = renderDocEditor({
    persistence: {
      getConfig: async () => new Promise((rs) => setTimeout(() => rs(docValidationResult.data))),
      uploadFile: async (file) => URL.createObjectURL(file),
    },
  });

  return <div className="doc-editor">{editor}</div>;
}

export default App;
