import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";

import { seedTextPanel } from "../lib/seedPanel";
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

export const shadcnDisplayCatalog = defineCatalog([
  defineBlock({
    type: "shadcnCard",
    name: "Shadcn Card",
    description: "Container slot — nest Button, Text, Accordion, anything",
    layerIcon: shadcnLayerIcon("CRD"),
    getLayerName: (block) => String(block.props.title || "Card"),
    component: ShadcnCardBlock,
    props: shadcnCardCatalogProps,
    slot: { titlePrefix: "Body" },
    defaultChildren: (create) => {
      return [
        seedTextPanel(
          create,
          "Drop blocks into this card body. Edit this text inline on the canvas.",
          "Intro",
        ),
        create("shadcnTabs", {
          children: [
            {
              ...create("box", {
                props: { gap: ["8"] },
                children: [
                  create("shadcnInput", { props: { placeholder: "Display name" } }),
                  create("shadcnCheckbox", { props: { label: "Show on profile" } }),
                  create("shadcnButton", { props: { label: "Save", variant: "default" } }),
                ],
              }),
              layerTitle: "Profile",
            },
            {
              ...create("box", {
                props: { gap: ["8"] },
                children: [
                  create("shadcnSwitch", { props: { label: "Email digests" } }),
                  create("shadcnSelect", { props: { placeholder: "Timezone" } }),
                ],
              }),
              layerTitle: "Preferences",
            },
          ],
        }),
      ];
    },
  }),
  defineBlock({
    type: "shadcnAccordion",
    name: "Shadcn Accordion",
    description: "Each section is a slot — nest any blocks; rename in Layers",
    layerIcon: shadcnLayerIcon("ACC"),
    getLayerName: () => "Accordion",
    component: ShadcnAccordionBlock,
    props: shadcnAccordionCatalogProps,
    slot: { titlePrefix: "Section" },
    defaultChildren: (create) => {
      return [
        seedTextPanel(
          create,
          "Section body is a real slot. Add Text, Image, Button, or nest another Card.",
          "What is this?",
        ),
        seedTextPanel(
          create,
          "Rename sections in the Layers panel. Titles drive accordion triggers.",
          "How slots work",
        ),
        seedTextPanel(
          create,
          "Click nested Text on the canvas to edit with data-editable-text.",
          "Inline editing",
        ),
      ];
    },
  }),
  defineBlock({
    type: "shadcnTabs",
    name: "Shadcn Tabs",
    description: "Tab panels as slots — drop any catalog blocks inside",
    layerIcon: shadcnLayerIcon("TAB"),
    getLayerName: () => "Tabs",
    component: ShadcnTabsBlock,
    props: shadcnTabsCatalogProps,
    slot: { titlePrefix: "Tab" },
    defaultChildren: (create) => {
      return [
        seedTextPanel(create, "First tab content — nest anything here.", "Overview"),
        seedTextPanel(create, "Second tab — try dropping a Card or Form fields.", "Details"),
        create("box", {
          children: [
            create("shadcnAlert", {
              props: {
                title: "Nested alert",
                description: "Alerts and other primitives compose inside slots.",
              },
            }),
          ],
        }),
      ];
    },
  }),
  defineBlock({
    type: "shadcnAvatar",
    name: "Shadcn Avatar",
    description: "Avatar with canvas-editable fallback / alt",
    layerIcon: shadcnLayerIcon("AVT"),
    getLayerName: (block) => String(block.props.fallback || "Avatar"),
    component: ShadcnAvatarBlock,
    props: shadcnAvatarCatalogProps,
  }),
  defineBlock({
    type: "shadcnAlert",
    name: "Shadcn Alert",
    description: "Title & description editable on canvas",
    layerIcon: shadcnLayerIcon("ALT"),
    getLayerName: (block) => String(block.props.title || "Alert"),
    component: ShadcnAlertBlock,
    props: shadcnAlertCatalogProps,
  }),
]);
