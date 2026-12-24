import { BASE_COLORS_PRESETS } from "@/shared/colorPresets";

import {
  createQubixNodeSchemaFromCatalog,
  createQubixNodeFactory,
  mergeQubixNodeCatalogs,
  type QubixNodeCatalogItem,
} from "../catalog";
import { EditableRichText } from "../features/Editor/RichTextEditing";
import { type ComponentsMap } from "../integration";
import { configureSlotMetadataFromCatalog, type SlotCatalogMetadata } from "../lib/slotChildTitles";
import { createEditorRuntime, type CreateEditorRuntimeParams } from "../renderEditor";
import {
  defaultSupportsHeight,
  type PreviewComponent,
  type PreviewComponentGroup,
} from "../shared/editorApiContext";
import { registerListSearchAdapter } from "../shared/searchAdapters";
import { type QubixNode } from "../validation";

import { EditorHost } from "./EditorHost";
import {
  type CatalogTemplate,
  type CreateEditorFromCatalogParams,
  type PublicEditorRuntimeFromCatalog,
  type RenderEditorFromCatalogParams,
} from "./publicCatalogTypes";
import { createPageConfigValidatorFromCatalog } from "./validatePageConfigFromCatalog";

export type {
  CatalogTemplate,
  CreateEditorFromCatalogParams,
  EditorPersistence,
  NormalizedEditorPersistence,
  PublicEditorRuntimeFromCatalog,
  QubixCatalogGroup,
  RenderEditorFromCatalog,
  RenderEditorFromCatalogParams,
  RenderModalParams,
  SupportsHeightFn,
  UploadFileHandler,
  ValidateConfigFn,
  ValidateConfigInput,
} from "./publicCatalogTypes";

const EDITOR_RICH_TEXT_TYPE = "richText";

function resolveEditorComponent<Node extends QubixNode>(
  item: QubixNodeCatalogItem<Node>,
): ComponentsMap<Node>[Node["type"]] {
  if (item.type === EDITOR_RICH_TEXT_TYPE) {
    return EditableRichText as unknown as ComponentsMap<Node>[Node["type"]];
  }

  return item.component;
}

function toPreviewComponent<Node extends QubixNode>(
  item: QubixNodeCatalogItem<Node>,
): PreviewComponent<Node> {
  return {
    type: item.type,
    name: item.editor.name,
    description: item.editor.description,
    icon: item.editor.layerIcon,
  };
}

function createPreviewGroups<Node extends QubixNode>(
  catalog: QubixNodeCatalogItem<Node>[],
  catalogGroups: CreateEditorFromCatalogParams<Node>["catalogGroups"],
): PreviewComponentGroup<Node>[] {
  if (catalogGroups) {
    return catalogGroups.map((group) => ({
      title: group.title,
      components: group.catalog.map(toPreviewComponent),
    }));
  }

  return [{ title: "", components: catalog.map(toPreviewComponent) }];
}

function resolveCatalog<Node extends QubixNode>(
  params: CreateEditorFromCatalogParams<Node>,
): QubixNodeCatalogItem<Node>[] {
  if (params.catalogGroups) {
    return mergeQubixNodeCatalogs(...params.catalogGroups.map((group) => group.catalog));
  }

  if (params.catalog) {
    return params.catalog;
  }

  throw new Error(
    "[createEditorFromCatalog]: either `catalog` or `catalogGroups` must be provided",
  );
}

function createCatalogByType<Node extends QubixNode = QubixNode>(
  catalog: QubixNodeCatalogItem<Node>[],
): Record<Node["type"], QubixNodeCatalogItem<Node>> {
  return Object.fromEntries(catalog.map((item) => [item.type, item])) as Record<
    Node["type"],
    QubixNodeCatalogItem<Node>
  >;
}

function normalizeTemplates<Node extends QubixNode = QubixNode>(
  templates: CatalogTemplate<Node>[] | undefined,
) {
  if (!templates || templates.length === 0) {
    return [];
  }

  return templates.map((template) => ({
    ...template,
    kind: template.kind ?? "section",
  }));
}

/**
 * Builds an editor runtime from a node catalog.
 *
 * Catalog items with `type: "richText"` use `EditableRichText` in the editor
 * (lazy TipTap). Pass the public `RichText` component in the catalog for
 * runtime metadata; the editor swaps the canvas component automatically.
 */
export function createEditorFromCatalog<
  Node extends QubixNode = QubixNode,
  TData extends Record<string, unknown> = Record<string, unknown>,
>(params: CreateEditorFromCatalogParams<Node, TData>): PublicEditorRuntimeFromCatalog<Node, TData> {
  const {
    catalogGroups,
    listSearchAdapters,
    providerData: defaultProviderData,
    actionNames,
    renderModal,
    supportsHeight = defaultSupportsHeight,
    colorPresets = BASE_COLORS_PRESETS,
    templates,
  } = params;

  const catalog = resolveCatalog(params);
  const componentsPreviewGroups = createPreviewGroups(catalog, catalogGroups);
  const componentsPreviewList = componentsPreviewGroups.flatMap((group) => group.components);
  const catalogByType = createCatalogByType(catalog);
  const components = Object.fromEntries(
    catalog.map((item) => [item.type, resolveEditorComponent(item)]),
  ) as ComponentsMap<Node>;
  const blockSchema = createQubixNodeSchemaFromCatalog<Node>(catalog);
  const createQubixNode = createQubixNodeFactory(catalog);

  const runtimeParams: CreateEditorRuntimeParams<Node> = {
    settings: {
      componentsPreviewGroups,
      componentsPreviewList,
      templates: normalizeTemplates(templates),
      layers: {
        getIcon: (block) => catalogByType[block.type as Node["type"]]?.editor.layerIcon ?? <div />,
        getName: (block) => {
          const item = catalogByType[block.type as Node["type"]];

          if (!item) {
            return block.type;
          }

          if (item.editor.getLayerName) {
            return item.editor.getLayerName(block);
          }

          return item.editor.name;
        },
      },
      supportsHeight,
      colorPresets,
    },
    blockSchema,
    createQubixNode: (componentType, props, layout, children) =>
      createQubixNode(componentType as Node["type"], props, layout, children) as Node,
    qubixSchemas: Object.fromEntries(
      catalog.map((item) => [item.type, [item.schema, item.defaultProps]]),
    ) as Record<Node["type"], [(typeof catalog)[number]["schema"], Node["props"]]>,
  };

  listSearchAdapters?.forEach(registerListSearchAdapter);

  configureSlotMetadataFromCatalog(
    Object.fromEntries(
      catalog.filter((item) => item.editor.slot).map((item) => [item.type, item.editor.slot!]),
    ) as Partial<Record<Node["type"], SlotCatalogMetadata>>,
  );

  const runtime = createEditorRuntime(runtimeParams);
  const validateConfig = createPageConfigValidatorFromCatalog<Node>({ catalog });

  return {
    renderEditor: (renderParams: RenderEditorFromCatalogParams<TData>) => {
      const providerData = {
        ...(defaultProviderData ?? {}),
        ...(renderParams.providerData ?? {}),
        ...(actionNames ? { actionNames } : {}),
      } as TData & { actionNames?: string[] };

      return (
        <EditorHost<Node, TData & { actionNames?: string[] }>
          persistence={renderParams.persistence}
          runtime={runtime}
          components={components}
          providerData={providerData}
          renderModal={renderParams.renderModal ?? renderModal}
          renderLoading={renderParams.renderLoading}
          renderError={renderParams.renderError}
        />
      );
    },
    validateConfig,
  };
}
