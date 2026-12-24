/* eslint-disable react-refresh/only-export-components */
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";
import { field } from "@qubix-editor/editor/schema";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";

export const shadcnTooltipCatalogProps = {
  triggerLabel: field.text({ label: "Trigger label", default: "Hover me" }),
  content: field.text({ label: "Tooltip text", default: "Tooltip content" }),
} as const;

export type ShadcnTooltipProps = InferPropsFromFieldDefinitions<typeof shadcnTooltipCatalogProps>;

export function ShadcnTooltipBlock({
  triggerLabel,
  content,
  layout,
  className,
}: ShadcnTooltipProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnTooltip" className={className}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline">
              <span data-editable-text="triggerLabel">{triggerLabel}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p data-editable-text="content">{content}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </ShadcnBlockShell>
  );
}
