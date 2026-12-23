/* eslint-disable react-refresh/only-export-components */
import {
  useQubixDropOwnerProps,
  getQubixDropParentProps,
  RenderBlockChildren,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";
import { field } from "@qubix-editor/editor/schema";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";

const sheetSides = ["right", "left", "top", "bottom"] as const;

export const shadcnSheetCatalogProps = {
  triggerLabel: field.text({ label: "Trigger label", default: "Open sheet" }),
  title: field.text({ label: "Title", default: "Sheet" }),
  description: field.textarea({
    label: "Description",
    default: "Slide-over panel — nest any blocks in the body slot.",
  }),
  side: field.select({
    label: "Side",
    options: sheetSides,
    default: "right",
    responsive: false,
  }),
  openByDefault: field.boolean({ label: "Open by default", default: false, responsive: false }),
} as const;

export type ShadcnSheetProps = InferPropsFromFieldDefinitions<typeof shadcnSheetCatalogProps>;

type ShadcnSheetBlockProps = ShadcnSheetProps &
  SlotBlockProps & {
    className?: string;
  };

export function ShadcnSheetBlock({
  triggerLabel,
  title,
  description,
  side,
  openByDefault,
  layout,
  children,

  className,
}: ShadcnSheetBlockProps) {
  const owner = useQubixDropOwnerProps();
  const [open, setOpen] = useState(openByDefault);

  return (
    <ShadcnBlockShell layout={layout} type="shadcnSheet" className={className}>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline">
            <span data-editable-text="triggerLabel">{triggerLabel}</span>
          </Button>
        </SheetTrigger>
        <SheetContent side={side}>
          <SheetHeader>
            <SheetTitle data-editable-text="title">{title}</SheetTitle>
            <SheetDescription data-editable-text="description">{description}</SheetDescription>
          </SheetHeader>
          <div
            {...owner}
            {...getQubixDropParentProps()}
            className="flex flex-1 flex-col gap-3 overflow-auto px-4 pb-4"
          >
            <RenderBlockChildren children={children} dropCells />
          </div>
        </SheetContent>
      </Sheet>
    </ShadcnBlockShell>
  );
}
