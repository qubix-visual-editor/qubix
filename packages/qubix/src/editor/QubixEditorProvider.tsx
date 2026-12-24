import { useCallback, useId, useMemo, useState } from "react";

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

import type { QubixEditorProviderProps } from "./types";
import type { CreateQubixNodeFromCatalog } from "../catalog/documentCatalog";
import type { createRenderPageFromCatalog } from "../runtime/createRendererFromCatalog";
import type { PageConfig, QubixNode } from "../validation";

export function QubixEditorProvider<
  Node extends QubixNode,
  Data extends Record<string, unknown> = Record<string, unknown>,
>(
  props: QubixEditorProviderProps<Node, Data> & {
    titles: ReadonlyMap<string, string>;
    renderPage: ReturnType<typeof createRenderPageFromCatalog<Node>>;
    createBlock: CreateQubixNodeFromCatalog<Node>;
  },
) {
  const {
    catalog,
    catalogGroups,
    className,
    renderPage,
    titles,
    pageConfig,
    mode: hostMode,
    providerData,
    actions,
    actionNames,
    onChange,
  } = props;
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState<"desktop" | "mobile">();
  const [mode, setMode] = useState<"desktop" | "mobile">(hostMode ?? "desktop");
  const selection = useCanvasSelection(pageConfig);
  const desiredPreview = editing ? (preview ?? mode) : undefined;
  const canvasPreview = editing ? preview : undefined;
  const scope = useId();
  const resolvedCatalog = catalog as EmbeddedEnvironment["resolvedCatalog"];
  const createBlock = props.createBlock as EmbeddedEnvironment["createBlock"];
  const onDeviceChange = useCallback((device: "desktop" | "mobile") => {
    setMode(device);
  }, []);
  const renderedPage = useMemo(() => {
    if (!editing) {
      return pageConfig;
    }

    const modals = Object.fromEntries(
      Object.entries(pageConfig.modals).map(([id, modal]) => [
        id,
        { ...modal, blocks: revealHidden(modal.blocks) },
      ]),
    );

    return { ...pageConfig, blocks: revealHidden(pageConfig.blocks), modals };
  }, [editing, pageConfig]);

  const {
    persistence,
    templates,
    listSearchAdapters,
    colorPresets,
    supportsHeight,
    validateConfig,
  } = props;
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
  const data = useMemo(
    () => ({ ...providerData, ...(actionNames ? { actionNames } : {}) }),
    [providerData, actionNames],
  );
  const display = useMemo(
    () => ({
      scope,
      mode,
      preview: desiredPreview,
      setEditing,
      setPreview,
      providerData: data,
      actions,
      className,
    }),
    [scope, mode, desiredPreview, data, actions, className],
  );
  const doc = useMemo(
    () => ({
      pageConfig,
      writable: !!onChange,
      onChange: (config: PageConfig) => onChange?.(config as typeof pageConfig),
      persistence: persistence as EmbeddedEnvironment["persistence"],
      validateConfig: validateConfig as EmbeddedEnvironment["validateConfig"],
    }),
    [pageConfig, onChange, persistence, validateConfig],
  );

  return (
    <DocumentContext.Provider value={doc}>
      <CatalogContext.Provider value={catalogState}>
        <SessionContext.Provider value={selection}>
          <DisplayContext.Provider value={display}>
            {renderPage(renderedPage, {
              mode,
              preview: canvasPreview,
              className,
              providerData: data as Data,
              actions,
              onDeviceChange,
              nodeScope: editing ? scope : undefined,
              canvasProps: editing
                ? {
                    "data-qubix-canvas": scope,
                    "data-editor-editing": "",
                    "data-preview-device": desiredPreview,
                  }
                : undefined,
              openedModalId: selection.openedModalId,
              openModal: selection.openModal,
              closeModal: selection.closeModal,
            })}
            {props.children}
          </DisplayContext.Provider>
        </SessionContext.Provider>
      </CatalogContext.Provider>
    </DocumentContext.Provider>
  );
}
