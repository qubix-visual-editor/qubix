import { useState } from "react";

import { useLazyPanel } from "../react/useLazyPanel";

import type { JsonDraft } from "./JsonPanel";

// Panel owns the drafts and lazy imports even when the phone sheet unmounts its content.
export function usePanelTabs() {
  const [draft, setDraft] = useState<JsonDraft>();
  const [showStyles, onTab] = useState(false);

  return {
    draft,
    setDraft,
    inspector: {
      showStyles,
      onTab,
      Properties: useLazyPanel(() => import("../inspector/PropertiesPanel")),
      ModalSettings: useLazyPanel(() => import("../inspector/ModalSettings")),
    },
    VariablesPanel: useLazyPanel(() => import("./VariablesPanel")),
    JsonPanel: useLazyPanel(() => import("./JsonPanel")),
    LayersPanel: useLazyPanel(() => import("../layers/LayersPanel")),
    PhoneCatalog: useLazyPanel(() => import("../catalog/PhoneCatalog")),
    Catalog: useLazyPanel(() => import("../catalog/CatalogPanel")),
    ModalsPanel: useLazyPanel(() => import("../modals/ModalsPanel")),
  };
}

export type PanelTabs = ReturnType<typeof usePanelTabs>;
