/* eslint-disable react-refresh/only-export-components */
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";
import { field } from "@qubix-editor/editor/schema";
import { InfoIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";

const alertVariants = ["default", "destructive"] as const;

export const shadcnAlertCatalogProps = {
  variant: field.select({
    label: "Variant",
    options: alertVariants,
    default: "default",
    responsive: false,
  }),
  title: field.text({ label: "Title", default: "Heads up" }),
  description: field.textarea({
    label: "Description",
    default: "Click the title or description to edit on the canvas.",
  }),
} as const;

export type ShadcnAlertProps = InferPropsFromFieldDefinitions<typeof shadcnAlertCatalogProps>;

export function ShadcnAlertBlock({
  variant,
  title,
  description,
  layout,
  className,
}: ShadcnAlertProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnAlert" className={className}>
      <Alert variant={variant}>
        <InfoIcon />
        <AlertTitle data-editable-text="title">{title}</AlertTitle>
        <AlertDescription data-editable-text="description">{description}</AlertDescription>
      </Alert>
    </ShadcnBlockShell>
  );
}
