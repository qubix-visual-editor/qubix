
import { defineQubixNodes } from "@qubix-editor/editor/runtime";
import type { CreateQubixNodeFromCatalog } from "@qubix-editor/editor/runtime";
import type { QubixNode } from "@qubix-editor/editor/validation";

import { asCatalogComponent } from "../../../features/editorDemo/utils/asCatalogComponent";
import { seedNode, seedTextPanel } from "../lib/seedPanel";
import { shadcnLayerIcon } from "../lib/layerIcon";

import { ShadcnDialogBlock, shadcnDialogCatalogProps, type ShadcnDialogProps } from "./Dialog";
import {
  ShadcnDropdownMenuBlock,
  shadcnDropdownMenuCatalogProps,
  type ShadcnDropdownMenuProps,
} from "./DropdownMenu";
import { ShadcnSheetBlock, shadcnSheetCatalogProps, type ShadcnSheetProps } from "./Sheet";
import { ShadcnTooltipBlock, shadcnTooltipCatalogProps, type ShadcnTooltipProps } from "./Tooltip";

export type {
  ShadcnDialogProps,
  ShadcnDropdownMenuProps,
  ShadcnSheetProps,
  ShadcnTooltipProps,
};

export {
  shadcnDialogCatalogProps,
  shadcnDropdownMenuCatalogProps,
  shadcnSheetCatalogProps,
  shadcnTooltipCatalogProps,
};

function asCreate(create: CreateQubixNodeFromCatalog<QubixNode>): CreateQubixNodeFromCatalog {
  return create as CreateQubixNodeFromCatalog;
}

export const shadcnOverlaysCatalog = defineQubixNodes({
  shadcnDialog: {
    name: "Shadcn Dialog",
    description: "Modal with nestable body slot — enable Open by default to edit",
    layerIcon: shadcnLayerIcon("DLG"),
    getLayerName: (block: QubixNode) =>
      String((block.props as ShadcnDialogProps | undefined)?.title || "Dialog"),
    component: asCatalogComponent(ShadcnDialogBlock),
    props: shadcnDialogCatalogProps,
    slot: { titlePrefix: "Body" },
    defaultChildren: (create) => {
      const c = asCreate(create);
      return [
        seedTextPanel(
          c,
          "Dialog body is a slot. Nest inputs, text, buttons — turn on Open by default to edit.",
          "Content",
        ),
        seedNode(c, "shadcnInput", { placeholder: "Name" }),
        seedNode(c, "shadcnTextarea", { placeholder: "Notes" }),
        seedNode(c, "shadcnButton", { label: "Submit", variant: "default" }),
      ];
    },
  },
  shadcnSheet: {
    name: "Shadcn Sheet",
    description: "Slide-over with nestable body — compose forms/settings",
    layerIcon: shadcnLayerIcon("SHT"),
    getLayerName: (block: QubixNode) =>
      String((block.props as ShadcnSheetProps | undefined)?.title || "Sheet"),
    component: asCatalogComponent(ShadcnSheetBlock),
    props: shadcnSheetCatalogProps,
    slot: { titlePrefix: "Body" },
    defaultChildren: (create) => {
      const c = asCreate(create);
      return [
        seedTextPanel(
          c,
          "Sheet body accepts any blocks. Great for settings panels.",
          "Panel",
        ),
        seedNode(c, "shadcnInput", { placeholder: "Workspace name" }),
        seedNode(c, "shadcnSwitch", { label: "Enable notifications" }),
        seedNode(c, "shadcnSeparator", {}),
        seedNode(c, "shadcnButton", { label: "Save changes" }),
      ];
    },
  },
  shadcnDropdownMenu: {
    name: "Shadcn Dropdown",
    description: "Menu items editable on canvas via list field",
    layerIcon: shadcnLayerIcon("DDM"),
    getLayerName: () => "Dropdown",
    component: asCatalogComponent(ShadcnDropdownMenuBlock),
    props: shadcnDropdownMenuCatalogProps,
  },
  shadcnTooltip: {
    name: "Shadcn Tooltip",
    description: "Trigger & content editable on canvas",
    layerIcon: shadcnLayerIcon("TIP"),
    getLayerName: () => "Tooltip",
    component: asCatalogComponent(ShadcnTooltipBlock),
    props: shadcnTooltipCatalogProps,
  },
});
