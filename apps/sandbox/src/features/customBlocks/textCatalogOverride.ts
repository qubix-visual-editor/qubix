import { richTextCatalogProps, textCatalogProps } from "@qubix-editor/editor/integration";
import { field } from "@qubix-editor/editor/schema";

const appTypographyVariantField = field.select({
  label: "Text style",
  options: ["heading", "body", "caption"] as const,
  default: ["body"],
  display: "typographyVariant",
  getOptionLabel: (value) => ({ heading: "Heading", body: "Body", caption: "Caption" })[value],
  getOptionPreview: (value) => ({ className: `app-type-${value}` }),
});

export const appTextCatalogProps = {
  ...textCatalogProps,
  variant: appTypographyVariantField,
} as const;

export const appRichTextCatalogProps = {
  ...richTextCatalogProps,
  variant: appTypographyVariantField,
} as const;
