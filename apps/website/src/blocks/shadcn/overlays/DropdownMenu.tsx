/* eslint-disable react-refresh/only-export-components */
import { buildListEditableTextPath } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import {
  createSchemaFromFields,
  field,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";

const menuItemSchema = createSchemaFromFields({
  label: field.text({ label: "Label", default: "Item" }),
});

export const shadcnDropdownMenuCatalogProps = {
  triggerLabel: field.text({ label: "Trigger label", default: "Open menu" }),
  label: field.text({ label: "Menu label", default: "My Account" }),
  items: field.list({
    label: "Items",
    itemSchema: menuItemSchema,
    getOptionLabel: (item) => String((item as { label?: string }).label ?? "Item"),
    default: [
      { label: "Profile" },
      { label: "Billing" },
      { label: "Team" },
      { label: "Subscription" },
    ],
  }),
} as const;

export type ShadcnDropdownMenuProps = InferPropsFromFieldDefinitions<
  typeof shadcnDropdownMenuCatalogProps
>;

export function ShadcnDropdownMenuBlock({
  triggerLabel,
  label,
  items,
  layout,
  className,
}: ShadcnDropdownMenuProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnDropdownMenu" className={className}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            <span data-editable-text="triggerLabel">{triggerLabel}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-48">
          <DropdownMenuLabel data-editable-text="label">{label}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {items.map((item, index) => (
            <DropdownMenuItem key={`${item.label}-${index}`}>
              <span data-editable-text={buildListEditableTextPath("items", "label", index)}>
                {item.label}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </ShadcnBlockShell>
  );
}
