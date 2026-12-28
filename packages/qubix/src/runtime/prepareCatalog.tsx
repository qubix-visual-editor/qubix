import { useMemo } from "react";

import { createQubixNodeFactory } from "../catalog/documentCatalog";
import { createPageConfigValidatorFromCatalog } from "../catalog/validate";
import { slotTitles } from "../lib/slotChildTitles";

import { mergeQubixNodeCatalogs } from "./blockCatalog";
import { createRenderPageFromCatalog } from "./createRendererFromCatalog";
import { usePageCanvas } from "./usePageCanvas";

import type { EditorProviderProps, QubixEditorProviderProps } from "../editor/types";
import type { QubixNode } from "../validation";
import type { CreateEditorFromCatalogParams } from "./publicCatalogTypes";

export type PageState<Node extends QubixNode> = {
  canvas: ReturnType<typeof usePageCanvas<Node>>;
  options: QubixEditorProviderProps<Node> & {
    titles: ReadonlyMap<string, string>;
    createBlock: ReturnType<typeof createQubixNodeFactory<Node>>;
  };
};

export function prepareCatalog<Node extends QubixNode, Data extends Record<string, unknown>>(
  params: CreateEditorFromCatalogParams<Node, Data>,
) {
  const catalog = params.catalogGroups
    ? mergeQubixNodeCatalogs(...params.catalogGroups.map((group) => group.catalog))
    : params.catalog;

  if (!catalog) throw Error("Either catalog or catalogGroups must be provided");

  const validateConfig = createPageConfigValidatorFromCatalog<Node>({ catalog });
  const createBlock = createQubixNodeFactory<Node>(catalog);
  const titles = slotTitles(catalog);
  const renderPage = createRenderPageFromCatalog<Node>(
    { catalog, renderModal: params.renderModal },
    titles,
  );

  const prepared = { ...params, catalog, titles, createBlock, validateConfig };

  type Props = Omit<EditorProviderProps<Node, Data>, "children" | "onChange"> & {
    onChange?: EditorProviderProps<Node, Data>["onChange"];
  };

  function usePage({ config, ...props }: Props) {
    const canvas = usePageCanvas(config, props.mode);
    const data = useMemo(
      () => ({
        ...(props.providerData ?? params.providerData),
        ...(params.actionNames ? { actionNames: params.actionNames } : {}),
      }),
      [props.providerData],
    );

    const options = { ...prepared, ...props, pageConfig: config, providerData: data };

    const content = renderPage(canvas.page, {
      ...canvas.params,
      className: props.className,
      providerData: data,
      actions: props.actions,
    });

    return { page: { canvas, options }, content };
  }

  return { usePage, createBlock, validateConfig };
}
