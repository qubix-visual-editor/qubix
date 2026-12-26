/* eslint-disable react-refresh/only-export-components */

import { buildListEditableTextPath } from "@qubix-editor/editor/integration";
import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import {
  createSchemaFromFields,
  field,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";
import { shadcnLayerIcon } from "../lib/layerIcon";

const buttonVariants = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;
const buttonSizes = ["default", "xs", "sm", "lg"] as const;
const badgeVariants = ["default", "secondary", "destructive", "outline", "ghost", "link"] as const;

export const shadcnButtonCatalogProps = {
  label: field.text({ label: "Label", default: "Button" }),
  variant: field.select({
    label: "Variant",
    options: buttonVariants,
    default: "default",
    responsive: false,
  }),
  size: field.select({
    label: "Size",
    options: buttonSizes,
    default: "default",
    responsive: false,
  }),
  disabled: field.boolean({ label: "Disabled", default: false, responsive: false }),
} as const;

export type ShadcnButtonProps = InferPropsFromFieldDefinitions<typeof shadcnButtonCatalogProps>;

function ShadcnButtonBlock({
  label,
  variant,
  size,
  disabled,
  layout,
  className,
}: ShadcnButtonProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnButton" className={className}>
      <Button variant={variant} size={size} disabled={disabled}>
        <span data-editable-text="label">{label}</span>
      </Button>
    </ShadcnBlockShell>
  );
}

export const shadcnBadgeCatalogProps = {
  label: field.text({ label: "Label", default: "Badge" }),
  variant: field.select({
    label: "Variant",
    options: badgeVariants,
    default: "default",
    responsive: false,
  }),
} as const;

export type ShadcnBadgeProps = InferPropsFromFieldDefinitions<typeof shadcnBadgeCatalogProps>;

function ShadcnBadgeBlock({
  label,
  variant,
  layout,
  className,
}: ShadcnBadgeProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnBadge" className={className}>
      <Badge variant={variant}>
        <span data-editable-text="label">{label}</span>
      </Badge>
    </ShadcnBlockShell>
  );
}

export const shadcnInputCatalogProps = {
  placeholder: field.text({ label: "Placeholder", default: "Type here…" }),
  value: field.text({ label: "Value", default: "" }),
  disabled: field.boolean({ label: "Disabled", default: false, responsive: false }),
} as const;

export type ShadcnInputProps = InferPropsFromFieldDefinitions<typeof shadcnInputCatalogProps>;

function ShadcnInputBlock({
  placeholder,
  value,
  disabled,
  layout,
  className,
}: ShadcnInputProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnInput" className={className}>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground" data-editable-text="placeholder">
          {placeholder}
        </span>
        <Input placeholder={placeholder} defaultValue={value} disabled={disabled} />
      </div>
    </ShadcnBlockShell>
  );
}

export const shadcnTextareaCatalogProps = {
  placeholder: field.text({ label: "Placeholder", default: "Write something…" }),
  value: field.textarea({ label: "Value", default: "" }),
  disabled: field.boolean({ label: "Disabled", default: false, responsive: false }),
} as const;

export type ShadcnTextareaProps = InferPropsFromFieldDefinitions<typeof shadcnTextareaCatalogProps>;

function ShadcnTextareaBlock({
  placeholder,
  value,
  disabled,
  layout,
  className,
}: ShadcnTextareaProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnTextarea" className={className}>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground" data-editable-text="placeholder">
          {placeholder}
        </span>
        <Textarea placeholder={placeholder} defaultValue={value} disabled={disabled} />
      </div>
    </ShadcnBlockShell>
  );
}

export const shadcnCheckboxCatalogProps = {
  label: field.text({ label: "Label", default: "Accept terms" }),
  checked: field.boolean({ label: "Checked", default: false, responsive: false }),
  disabled: field.boolean({ label: "Disabled", default: false, responsive: false }),
} as const;

export type ShadcnCheckboxProps = InferPropsFromFieldDefinitions<typeof shadcnCheckboxCatalogProps>;

function ShadcnCheckboxBlock({
  label,
  checked,
  disabled,
  layout,
  className,
}: ShadcnCheckboxProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnCheckbox" className={className}>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox defaultChecked={checked} disabled={disabled} />
        <span data-editable-text="label">{label}</span>
      </label>
    </ShadcnBlockShell>
  );
}

const selectOptionItemSchema = createSchemaFromFields({
  label: field.text({ label: "Label", default: "Option" }),
  value: field.text({ label: "Value", default: "option" }),
});

export const shadcnSelectCatalogProps = {
  placeholder: field.text({ label: "Placeholder", default: "Pick an option" }),
  options: field.list({
    label: "Options",
    itemSchema: selectOptionItemSchema,
    getOptionLabel: (item) => String((item as { label?: string }).label ?? "Option"),
    default: [
      { label: "Apple", value: "apple" },
      { label: "Banana", value: "banana" },
      { label: "Orange", value: "orange" },
    ],
  }),
  disabled: field.boolean({ label: "Disabled", default: false, responsive: false }),
} as const;

export type ShadcnSelectProps = InferPropsFromFieldDefinitions<typeof shadcnSelectCatalogProps>;

function ShadcnSelectBlock({
  placeholder,
  options,
  disabled,
  layout,
  className,
}: ShadcnSelectProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnSelect" className={className}>
      <div className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground" data-editable-text="placeholder">
          {placeholder}
        </span>
        <Select disabled={disabled}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option, index) => (
              <SelectItem key={option.value} value={option.value}>
                <span data-editable-text={buildListEditableTextPath("options", "label", index)}>
                  {option.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </ShadcnBlockShell>
  );
}

export const shadcnSwitchCatalogProps = {
  label: field.text({ label: "Label", default: "Airplane mode" }),
  checked: field.boolean({ label: "Checked", default: false, responsive: false }),
  disabled: field.boolean({ label: "Disabled", default: false, responsive: false }),
} as const;

export type ShadcnSwitchProps = InferPropsFromFieldDefinitions<typeof shadcnSwitchCatalogProps>;

function ShadcnSwitchBlock({
  label,
  checked,
  disabled,
  layout,
  className,
}: ShadcnSwitchProps & { layout?: DeviceLayout; className?: string }) {
  const [on, setOn] = useState(checked);

  return (
    <ShadcnBlockShell layout={layout} type="shadcnSwitch" className={className}>
      <label className="flex items-center gap-2 text-sm">
        <Switch checked={on} onCheckedChange={setOn} disabled={disabled} />
        <span data-editable-text="label">{label}</span>
      </label>
    </ShadcnBlockShell>
  );
}

export const shadcnSeparatorCatalogProps = {
  orientation: field.select({
    label: "Orientation",
    options: ["horizontal", "vertical"] as const,
    default: "horizontal",
    responsive: false,
  }),
} as const;

export type ShadcnSeparatorProps = InferPropsFromFieldDefinitions<
  typeof shadcnSeparatorCatalogProps
>;

function ShadcnSeparatorBlock({
  orientation,
  layout,
  className,
}: ShadcnSeparatorProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell
      layout={layout}
      type="shadcnSeparator"
      className={orientation === "vertical" ? `h-16 ${className ?? ""}` : className}
    >
      <Separator orientation={orientation} />
    </ShadcnBlockShell>
  );
}

export const shadcnActionsFormsCatalog = defineCatalog([
  defineBlock({
    type: "shadcnButton",
    name: "Shadcn Button",
    description: "Label editable on canvas — drop into Card/Dialog slots",
    layerIcon: shadcnLayerIcon("BTN"),
    getLayerName: (block) => String(block.props.label || "Button"),
    component: ShadcnButtonBlock,
    props: shadcnButtonCatalogProps,
  }),
  defineBlock({
    type: "shadcnBadge",
    name: "Shadcn Badge",
    description: "Status badge — edit label on canvas",
    layerIcon: shadcnLayerIcon("BDG"),
    getLayerName: (block) => String(block.props.label || "Badge"),
    component: ShadcnBadgeBlock,
    props: shadcnBadgeCatalogProps,
  }),
  defineBlock({
    type: "shadcnInput",
    name: "Shadcn Input",
    description: "Text input — placeholder editable on canvas",
    layerIcon: shadcnLayerIcon("INP"),
    getLayerName: () => "Input",
    component: ShadcnInputBlock,
    props: shadcnInputCatalogProps,
  }),
  defineBlock({
    type: "shadcnTextarea",
    name: "Shadcn Textarea",
    description: "Multiline field — placeholder editable on canvas",
    layerIcon: shadcnLayerIcon("TXA"),
    getLayerName: () => "Textarea",
    component: ShadcnTextareaBlock,
    props: shadcnTextareaCatalogProps,
  }),
  defineBlock({
    type: "shadcnCheckbox",
    name: "Shadcn Checkbox",
    description: "Checkbox — label editable on canvas",
    layerIcon: shadcnLayerIcon("CHK"),
    getLayerName: (block) => String(block.props.label || "Checkbox"),
    component: ShadcnCheckboxBlock,
    props: shadcnCheckboxCatalogProps,
  }),
  defineBlock({
    type: "shadcnSelect",
    name: "Shadcn Select",
    description: "Select — option labels editable on canvas",
    layerIcon: shadcnLayerIcon("SEL"),
    getLayerName: () => "Select",
    component: ShadcnSelectBlock,
    props: shadcnSelectCatalogProps,
  }),
  defineBlock({
    type: "shadcnSwitch",
    name: "Shadcn Switch",
    description: "Toggle — label editable on canvas",
    layerIcon: shadcnLayerIcon("SW"),
    getLayerName: (block) => String(block.props.label || "Switch"),
    component: ShadcnSwitchBlock,
    props: shadcnSwitchCatalogProps,
  }),
  defineBlock({
    type: "shadcnSeparator",
    name: "Shadcn Separator",
    description: "Visual divider for grouping content",
    layerIcon: shadcnLayerIcon("SEP"),
    getLayerName: () => "Separator",
    component: ShadcnSeparatorBlock,
    props: shadcnSeparatorCatalogProps,
  }),
]);
