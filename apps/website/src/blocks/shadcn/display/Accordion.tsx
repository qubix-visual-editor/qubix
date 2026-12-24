/* eslint-disable react-refresh/only-export-components */
import { useLabeledSlotItems, type SlotBlockProps } from "@qubix-editor/editor/integration";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";
import { field } from "@qubix-editor/editor/schema";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";

export const shadcnAccordionCatalogProps = {
  type: field.select({
    label: "Type",
    options: ["single", "multiple"] as const,
    default: "single",
    responsive: false,
  }),
} as const;

export type ShadcnAccordionProps = InferPropsFromFieldDefinitions<
  typeof shadcnAccordionCatalogProps
>;

type ShadcnAccordionBlockProps = ShadcnAccordionProps &
  SlotBlockProps & {
    className?: string;
  };

export function ShadcnAccordionBlock({
  type = "single",
  layout,
  children,
  panelTitles,
  className,
}: ShadcnAccordionBlockProps) {
  const items = useLabeledSlotItems({
    children,
    parentBlockType: "shadcnAccordion",
    titleOverrides: panelTitles,
  });
  const defaultValue = items[0]?.key;

  return (
    <ShadcnBlockShell layout={layout} type="shadcnAccordion" className={className}>
      {type === "multiple" ? (
        <Accordion
          type="multiple"
          defaultValue={defaultValue ? [defaultValue] : []}
          className="w-full"
        >
          {items.map((item) => (
            <AccordionItem key={item.key} value={item.key}>
              <AccordionTrigger>{item.title}</AccordionTrigger>
              <AccordionContent>
                <div className="min-h-8">{item.content}</div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      ) : (
        <Accordion type="single" collapsible defaultValue={defaultValue} className="w-full">
          {items.map((item) => (
            <AccordionItem key={item.key} value={item.key}>
              <AccordionTrigger>{item.title}</AccordionTrigger>
              <AccordionContent>
                <div className="min-h-8">{item.content}</div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </ShadcnBlockShell>
  );
}
