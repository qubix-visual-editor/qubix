import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

export const primaryButtonCatalogProps = {
  label: field.text({ label: "Button text", default: "Get started" }),
  href: field.link({ label: "Button URL", default: { href: "#" } }),
  variant: field.select({
    label: "Variant",
    default: ["primary"],
    options: ["primary", "secondary", "outline"] as const,
    getOptionLabel: (value) => {
      if (value === "primary") return "Primary";
      if (value === "secondary") return "Secondary";
      return "Outline";
    },
  }),
} as const;

export type PrimaryButtonProps = InferPropsFromFieldDefinitions<typeof primaryButtonCatalogProps>;
