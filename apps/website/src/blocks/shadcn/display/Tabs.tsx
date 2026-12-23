/* eslint-disable react-refresh/only-export-components */
import {
  EMPTY_SLOT_PLACEHOLDER,
  useSlotItems,
  useSlotActiveKey,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";
import { field } from "@qubix-editor/editor/schema";
import { useMemo } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";

export const shadcnTabsCatalogProps = {
  ariaLabel: field.text({ label: "Aria label", default: "Tabs" }),
} as const;

export type ShadcnTabsProps = InferPropsFromFieldDefinitions<typeof shadcnTabsCatalogProps>;

type ShadcnTabsBlockProps = ShadcnTabsProps &
  SlotBlockProps & {
    className?: string;
  };

export function ShadcnTabsBlock({
  ariaLabel = "Tabs",
  layout,
  children,
  panelTitles,
  editorSlotBlockId,
  className,
}: ShadcnTabsBlockProps) {
  const items = useSlotItems(children, {
    parentBlockType: "shadcnTabs",
    titleOverrides: panelTitles,
  });
  const itemKeys = useMemo(() => items.map((item) => item.key), [items]);
  const [activeKey, setActiveKey] = useSlotActiveKey(editorSlotBlockId, itemKeys);

  return (
    <ShadcnBlockShell layout={layout} type="shadcnTabs" className={className}>
      <Tabs
        value={activeKey}
        onValueChange={setActiveKey}
        aria-label={ariaLabel}
        className="w-full"
      >
        <TabsList>
          {items.map((item) => (
            <TabsTrigger key={item.key} value={item.key}>
              {item.title}
            </TabsTrigger>
          ))}
        </TabsList>
        {items.length === 0 && EMPTY_SLOT_PLACEHOLDER}
        {items.map((item) => (
          <TabsContent key={item.key} value={item.key} className="min-h-8 pt-3">
            {item.content}
          </TabsContent>
        ))}
      </Tabs>
    </ShadcnBlockShell>
  );
}
