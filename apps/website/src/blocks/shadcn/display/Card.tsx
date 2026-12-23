/* eslint-disable react-refresh/only-export-components */
import {
  getQubixDropParentProps,
  RenderBlockChildren,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";
import { field } from "@qubix-editor/editor/schema";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";

export const shadcnCardCatalogProps = {
  title: field.text({ label: "Title", default: "Card title" }),
  description: field.text({
    label: "Description",
    default: "Nest any blocks in the body — Text, Button, Accordion…",
  }),
} as const;

export type ShadcnCardProps = InferPropsFromFieldDefinitions<typeof shadcnCardCatalogProps>;

type ShadcnCardBlockProps = ShadcnCardProps &
  SlotBlockProps & {
    className?: string;
  };

export function ShadcnCardBlock({
  title,
  description,
  layout,
  children,
  className,
}: ShadcnCardBlockProps) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnCard" className={className}>
      <Card>
        <CardHeader>
          <CardTitle data-editable-text="title">{title}</CardTitle>
          <CardDescription data-editable-text="description">{description}</CardDescription>
        </CardHeader>
        <CardContent {...getQubixDropParentProps()} className="flex flex-col gap-3">
          <RenderBlockChildren children={children} dropCells />
        </CardContent>
      </Card>
    </ShadcnBlockShell>
  );
}
