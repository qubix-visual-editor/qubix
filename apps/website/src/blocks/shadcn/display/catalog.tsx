
import { defineQubixNodes } from "@qubix-editor/editor/runtime";
import type { CreateQubixNodeFromCatalog } from "@qubix-editor/editor/runtime";
import type { QubixNode } from "@qubix-editor/editor/validation";

import { asCatalogComponent } from "../../../features/editorDemo/utils/asCatalogComponent";
import { seedNode, seedTextPanel } from "../lib/seedPanel";
import { shadcnLayerIcon } from "../lib/layerIcon";

import {
  ShadcnAccordionBlock,
  shadcnAccordionCatalogProps,
  type ShadcnAccordionProps,
} from "./Accordion";
import { ShadcnAlertBlock, shadcnAlertCatalogProps, type ShadcnAlertProps } from "./Alert";
import { ShadcnAvatarBlock, shadcnAvatarCatalogProps, type ShadcnAvatarProps } from "./Avatar";
import { ShadcnCardBlock, shadcnCardCatalogProps, type ShadcnCardProps } from "./Card";
import { ShadcnTabsBlock, shadcnTabsCatalogProps, type ShadcnTabsProps } from "./Tabs";

export type {
  ShadcnAccordionProps,
  ShadcnAlertProps,
  ShadcnAvatarProps,
  ShadcnCardProps,
  ShadcnTabsProps,
};

export {
  shadcnAccordionCatalogProps,
  shadcnAlertCatalogProps,
  shadcnAvatarCatalogProps,
  shadcnCardCatalogProps,
  shadcnTabsCatalogProps,
};

function asCreate(create: CreateQubixNodeFromCatalog<QubixNode>): CreateQubixNodeFromCatalog {
  return create as CreateQubixNodeFromCatalog;
}

export const shadcnDisplayCatalog = defineQubixNodes({
  shadcnCard: {
    name: "Shadcn Card",
    description: "Container slot — nest Button, Text, Accordion, anything",
    layerIcon: shadcnLayerIcon("CRD"),
    getLayerName: (block: QubixNode) =>
      String((block.props as ShadcnCardProps | undefined)?.title || "Card"),
    component: asCatalogComponent(ShadcnCardBlock),
    props: shadcnCardCatalogProps,
    slot: { titlePrefix: "Body" },
    defaultChildren: (create) => {
      const c = asCreate(create);
      return [
        seedTextPanel(
          c,
          "Drop blocks into this card body. Edit this text inline on the canvas.",
          "Intro",
        ),
        seedNode(c, "shadcnTabs", {}, [
          {
            ...seedNode(
              c,
              "box",
              { gap: ["8"] },
              [
                seedNode(c, "shadcnInput", { placeholder: "Display name" }),
                seedNode(c, "shadcnCheckbox", { label: "Show on profile" }),
                seedNode(c, "shadcnButton", { label: "Save", variant: "default" }),
              ],
            ),
            layerTitle: "Profile",
          },
          {
            ...seedNode(
              c,
              "box",
              { gap: ["8"] },
              [
                seedNode(c, "shadcnSwitch", { label: "Email digests" }),
                seedNode(c, "shadcnSelect", { placeholder: "Timezone" }),
              ],
            ),
            layerTitle: "Preferences",
          },
        ]),
      ];
    },
  },
  shadcnAccordion: {
    name: "Shadcn Accordion",
    description: "Each section is a slot — nest any blocks; rename in Layers",
    layerIcon: shadcnLayerIcon("ACC"),
    getLayerName: () => "Accordion",
    component: asCatalogComponent(ShadcnAccordionBlock),
    props: shadcnAccordionCatalogProps,
    slot: { titlePrefix: "Section" },
    defaultChildren: (create) => {
      const c = asCreate(create);
      return [
        seedTextPanel(
          c,
          "Section body is a real slot. Add Text, Image, Button, or nest another Card.",
          "What is this?",
        ),
        seedTextPanel(
          c,
          "Rename sections in the Layers panel. Titles drive accordion triggers.",
          "How slots work",
        ),
        seedTextPanel(
          c,
          "Click nested Text on the canvas to edit with data-editable-text.",
          "Inline editing",
        ),
      ];
    },
  },
  shadcnTabs: {
    name: "Shadcn Tabs",
    description: "Tab panels as slots — drop any catalog blocks inside",
    layerIcon: shadcnLayerIcon("TAB"),
    getLayerName: () => "Tabs",
    component: asCatalogComponent(ShadcnTabsBlock),
    props: shadcnTabsCatalogProps,
    slot: { titlePrefix: "Tab" },
    defaultChildren: (create) => {
      const c = asCreate(create);
      return [
        seedTextPanel(c, "First tab content — nest anything here.", "Overview"),
        seedTextPanel(c, "Second tab — try dropping a Card or Form fields.", "Details"),
        seedNode(c, "box", {}, [
          seedNode(c, "shadcnAlert", {
            title: "Nested alert",
            description: "Alerts and other primitives compose inside slots.",
          }),
        ]),
      ];
    },
  },
  shadcnAvatar: {
    name: "Shadcn Avatar",
    description: "Avatar with canvas-editable fallback / alt",
    layerIcon: shadcnLayerIcon("AVT"),
    getLayerName: (block: QubixNode) =>
      String((block.props as ShadcnAvatarProps | undefined)?.fallback || "Avatar"),
    component: asCatalogComponent(ShadcnAvatarBlock),
    props: shadcnAvatarCatalogProps,
  },
  shadcnAlert: {
    name: "Shadcn Alert",
    description: "Title & description editable on canvas",
    layerIcon: shadcnLayerIcon("ALT"),
    getLayerName: (block: QubixNode) =>
      String((block.props as ShadcnAlertProps | undefined)?.title || "Alert"),
    component: asCatalogComponent(ShadcnAlertBlock),
    props: shadcnAlertCatalogProps,
  },
});
