/* eslint-disable react-refresh/only-export-components */
import {
  EMPTY_SLOT_PLACEHOLDER,
  useSlotItems,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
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
  const items = useSlotItems(children, {
    parentBlockType: "shadcnAccordion",
    titleOverrides: panelTitles,
  });
  const defaultValue = items[0]?.key;
  const sections = items.map((item) => (
    <AccordionItem key={item.key} value={item.key}>
      <AccordionTrigger>{item.title}</AccordionTrigger>
      <AccordionContent className="min-h-8">{item.content}</AccordionContent>
    </AccordionItem>
  ));

  return (
    <ShadcnBlockShell layout={layout} type="shadcnAccordion" className={className}>
      {!sections.length ? (
        EMPTY_SLOT_PLACEHOLDER
      ) : type === "multiple" ? (
        <Accordion
          type="multiple"
          defaultValue={defaultValue ? [defaultValue] : []}
          className="w-full"
        >
          {sections}
        </Accordion>
      ) : (
        <Accordion type="single" collapsible defaultValue={defaultValue} className="w-full">
          {sections}
        </Accordion>
      )}
    </ShadcnBlockShell>
  );
}
