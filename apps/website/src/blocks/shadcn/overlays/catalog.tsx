import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";

import { seedTextPanel } from "../lib/seedPanel";
import { shadcnLayerIcon } from "../lib/layerIcon";

import { ShadcnDialogBlock, shadcnDialogCatalogProps, type ShadcnDialogProps } from "./Dialog";
import {
  ShadcnDropdownMenuBlock,
  shadcnDropdownMenuCatalogProps,
  type ShadcnDropdownMenuProps,
} from "./DropdownMenu";
import { ShadcnSheetBlock, shadcnSheetCatalogProps, type ShadcnSheetProps } from "./Sheet";
import { ShadcnTooltipBlock, shadcnTooltipCatalogProps, type ShadcnTooltipProps } from "./Tooltip";

export type { ShadcnDialogProps, ShadcnDropdownMenuProps, ShadcnSheetProps, ShadcnTooltipProps };

export {
  shadcnDialogCatalogProps,
  shadcnDropdownMenuCatalogProps,
  shadcnSheetCatalogProps,
  shadcnTooltipCatalogProps,
};

export const shadcnOverlaysCatalog = defineCatalog([
  defineBlock({
    type: "shadcnDialog",
    name: "Shadcn Dialog",
    description: "Modal with nestable body slot — enable Open by default to edit",
    layerIcon: shadcnLayerIcon("DLG"),
    getLayerName: (block) => String(block.props.title || "Dialog"),
    component: ShadcnDialogBlock,
    props: shadcnDialogCatalogProps,
    slot: { titlePrefix: "Body" },
    defaultChildren: (create) => {
      return [
        seedTextPanel(
          create,
          "Dialog body is a slot. Nest inputs, text, buttons — turn on Open by default to edit.",
          "Content",
        ),
        create("shadcnInput", { props: { placeholder: "Name" } }),
        create("shadcnTextarea", { props: { placeholder: "Notes" } }),
        create("shadcnButton", { props: { label: "Submit", variant: "default" } }),
      ];
    },
  }),
  defineBlock({
    type: "shadcnSheet",
    name: "Shadcn Sheet",
    description: "Slide-over with nestable body — compose forms/settings",
    layerIcon: shadcnLayerIcon("SHT"),
    getLayerName: (block) => String(block.props.title || "Sheet"),
    component: ShadcnSheetBlock,
    props: shadcnSheetCatalogProps,
    slot: { titlePrefix: "Body" },
    defaultChildren: (create) => {
      return [
        seedTextPanel(create, "Sheet body accepts any blocks. Great for settings panels.", "Panel"),
        create("shadcnInput", { props: { placeholder: "Workspace name" } }),
        create("shadcnSwitch", { props: { label: "Enable notifications" } }),
        create("shadcnSeparator"),
        create("shadcnButton", { props: { label: "Save changes" } }),
      ];
    },
  }),
  defineBlock({
    type: "shadcnDropdownMenu",
    name: "Shadcn Dropdown",
    description: "Menu items editable on canvas via list field",
    layerIcon: shadcnLayerIcon("DDM"),
    getLayerName: () => "Dropdown",
    component: ShadcnDropdownMenuBlock,
    props: shadcnDropdownMenuCatalogProps,
  }),
  defineBlock({
    type: "shadcnTooltip",
    name: "Shadcn Tooltip",
    description: "Trigger & content editable on canvas",
    layerIcon: shadcnLayerIcon("TIP"),
    getLayerName: () => "Tooltip",
    component: ShadcnTooltipBlock,
    props: shadcnTooltipCatalogProps,
  }),
]);
