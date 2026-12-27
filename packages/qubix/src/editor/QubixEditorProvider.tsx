import { useCallback, useMemo, type ReactNode } from "react";

import { revealHidden } from "../document/visibility";
import { BASE_COLORS_PRESETS } from "../shared/colorPresets";
import { defaultSupportsHeight } from "../shared/supportsHeight";

import {
  DocumentContext,
  DisplayContext,
  SessionContext,
  CatalogContext,
  type EmbeddedEnvironment,
} from "./provider/context";
import { useCanvasSelection } from "./provider/useCanvasSelection";

import type { PageState } from "../runtime/prepareCatalog";
import type { PageConfig, PageConfigWithQubixNodes, QubixNode } from "../validation";

function revealPage<Node extends QubixNode>(page: PageConfigWithQubixNodes<Node>) {
  const modals = Object.fromEntries(
    Object.entries(page.modals).map(([id, modal]) => [
      id,
      { ...modal, blocks: revealHidden(modal.blocks) },
    ]),
  );

  return { ...page, blocks: revealHidden(page.blocks), modals };
}

type Props<Node extends QubixNode> = {
  page: PageState<Node>;
  children: ReactNode;
  suspendHistory?: boolean;
};

export function QubixEditorProvider<Node extends QubixNode>({
  page,
  children,
  suspendHistory,
}: Props<Node>) {
  const { canvas, options } = page;
  const { scope, device, setEditing: attach, setPreview } = canvas;
  const { mode, openedModalId, openModal, closeModal } = canvas.params;
  const { clearModalSelection, ...selection } = useCanvasSelection();

  const setEditing = useCallback(
    (active: boolean) => {
      attach(active ? { reveal: revealPage, clearModalSelection } : undefined);
    },
    [attach, clearModalSelection],
  );

  const {
    catalog,
    catalogGroups,
    className,
    titles,
    pageConfig,
    providerData,
    actions,
    actionNames,
    onChange,
    persistence,
    templates,
    listSearchAdapters,
    colorPresets,
    supportsHeight,
    validateConfig,
  } = options;

  const resolvedCatalog = catalog as EmbeddedEnvironment["resolvedCatalog"];
  const createBlock = options.createBlock as EmbeddedEnvironment["createBlock"];

  const catalogState = useMemo(
    () => ({
      catalogGroups: catalogGroups as EmbeddedEnvironment["catalogGroups"],
      resolvedCatalog,
      slotTitles: titles,
      createBlock,
      templates,
      listSearchAdapters,
      actionNames,
      supportsHeight: supportsHeight ?? defaultSupportsHeight,
      colorPresets: colorPresets ?? BASE_COLORS_PRESETS,
    }),
    [
      catalogGroups,
      resolvedCatalog,
      titles,
      createBlock,
      templates,
      listSearchAdapters,
      actionNames,
      supportsHeight,
      colorPresets,
    ],
  );

  const display = useMemo(
    () => ({
      scope,
      mode,
      preview: device,
      setEditing,
      setPreview,
      providerData,
      actions,
      className,
    }),
    [scope, mode, device, providerData, actions, className, setEditing, setPreview],
  );

  const doc = useMemo(
    () => ({
      pageConfig,
      suspendHistory,
      writable: !!onChange,
      onChange: (config: PageConfig) => onChange?.(config as typeof pageConfig),
      persistence: persistence as EmbeddedEnvironment["persistence"],
      validateConfig: validateConfig as EmbeddedEnvironment["validateConfig"],
    }),
    [pageConfig, onChange, persistence, validateConfig, suspendHistory],
  );

  return (
    <DocumentContext.Provider value={doc}>
      <CatalogContext.Provider value={catalogState}>
        <SessionContext.Provider value={{ ...selection, openedModalId, openModal, closeModal }}>
          <DisplayContext.Provider value={display}>{children}</DisplayContext.Provider>
        </SessionContext.Provider>
      </CatalogContext.Provider>
    </DocumentContext.Provider>
  );
}
