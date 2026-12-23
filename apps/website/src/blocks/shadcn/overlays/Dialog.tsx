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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";

export const shadcnDialogCatalogProps = {
  triggerLabel: field.text({ label: "Trigger label", default: "Open dialog" }),
  title: field.text({ label: "Title", default: "Dialog title" }),
  description: field.textarea({
    label: "Description",
    default: "Body below is a slot — drop Text, Form fields, Buttons…",
  }),
  footerLabel: field.text({ label: "Footer dismiss label", default: "Close" }),
  openByDefault: field.boolean({ label: "Open by default", default: false, responsive: false }),
} as const;

export type ShadcnDialogProps = InferPropsFromFieldDefinitions<typeof shadcnDialogCatalogProps>;

type ShadcnDialogBlockProps = ShadcnDialogProps &
  SlotBlockProps & {
    className?: string;
  };

export function ShadcnDialogBlock({
  triggerLabel,
  title,
  description,
  footerLabel,
  openByDefault,
  layout,
  children,

  className,
}: ShadcnDialogBlockProps) {
  const owner = useQubixDropOwnerProps();
  const [open, setOpen] = useState(openByDefault);

  return (
    <ShadcnBlockShell layout={layout} type="shadcnDialog" className={className}>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <span data-editable-text="triggerLabel">{triggerLabel}</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle data-editable-text="title">{title}</DialogTitle>
            <DialogDescription data-editable-text="description">{description}</DialogDescription>
          </DialogHeader>
          <div {...owner} {...getQubixDropParentProps()} className="flex flex-col gap-3 py-1">
            <RenderBlockChildren children={children} dropCells />
          </div>
          {footerLabel ? (
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                <span data-editable-text="footerLabel">{footerLabel}</span>
              </Button>
            </DialogFooter>
          ) : null}
        </DialogContent>
      </Dialog>
    </ShadcnBlockShell>
  );
}
