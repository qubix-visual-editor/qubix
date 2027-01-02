import {
  withCatalogComponents,
  withCatalogProps as runtimeWithCatalogProps,
  defineBlock,
  defineCatalog,
  createQubix,
} from "@qubix-editor/editor/runtime";
import { withCatalogProps } from "@qubix-editor/editor/catalog";
import { field } from "@qubix-editor/editor/schema";
import type { QubixNodeCatalogItem } from "@qubix-editor/editor/editor";
import { heroes } from "./server.mjs";

const catalog = withCatalogComponents(
  heroes,
  { hero: ({ image }) => image },
  {
    hero: {
      fields: {
        image: ({ setValue }) => {
          setValue("url");
          return null;
        },
        "background.image": ({ path }) => path,
        "slides.image": ({ name }) => name,
        // @ts-expect-error list paths omit row numbers
        "slides.0.image": () => null,
      },
    },
  },
);
createQubix({ catalog });

const extendedHeroes = withCatalogProps(heroes, {
  hero: { tagline: field.text({ label: "Tagline", default: "" }) },
});
const catalogNativeComponents = withCatalogComponents(extendedHeroes, {
  hero: ({ image, tagline }) => `${image}${tagline}`,
});
createQubix({ catalog: catalogNativeComponents });

const runtimeExtendedHeroes = runtimeWithCatalogProps(heroes, {
  hero: { subtitle: field.text({ label: "Subtitle", default: "" }) },
});
const runtimeNativeCatalog = withCatalogComponents(runtimeExtendedHeroes, {
  hero: ({ image, subtitle }) => `${image}${subtitle}`,
});
createQubix({ catalog: runtimeNativeCatalog });
const legacy = defineCatalog([
  defineBlock({
    type: "text",
    name: "Text",
    props: { text: field.text({ label: "Text", default: "" }) },
    component: ({ text }) => text.toUpperCase(),
  }),
]);
const item: QubixNodeCatalogItem<{
  type: "text";
  props: { text: string };
  id: string;
  layout: {};
}> = legacy[0];
void item;
