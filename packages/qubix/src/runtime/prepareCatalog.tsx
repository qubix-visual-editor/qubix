import { mergeQubixNodeCatalogs } from "../catalog";
import { createQubixNodeFactory } from "../catalog/documentCatalog";
import { createPageConfigValidatorFromCatalog } from "../catalog/validate";
import { QubixEditorProvider } from "../editor/QubixEditorProvider";
import { slotTitles } from "../lib/slotChildTitles";

import { createRenderPageFromCatalog } from "./createRendererFromCatalog";

import type { EditorProviderProps } from "../editor/types";
import type { QubixNode } from "../validation";
import type { CreateEditorFromCatalogParams } from "./publicCatalogTypes";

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

  type Props = Omit<EditorProviderProps<Node, Data>, "onChange"> &
    Partial<Pick<EditorProviderProps<Node, Data>, "onChange">>;

  const Page = ({ config, providerData, ...props }: Props) => {
    return (
      <QubixEditorProvider<Node, Data>
        {...params}
        {...props}
        catalog={catalog}
        titles={titles}
        renderPage={renderPage}
        createBlock={createBlock}
        validateConfig={validateConfig}
        pageConfig={config}
        providerData={providerData ?? params.providerData}
      />
    );
  };

  return { Page, createBlock, validateConfig };
}
