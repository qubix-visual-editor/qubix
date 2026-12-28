import { coreQubixNodesCatalog, withCatalogProps } from "@qubix-editor/editor/catalog";
import { field } from "@qubix-editor/editor/schema";

const appTypographyVariantField = field.select({
  label: "Text style",
  options: ["heading", "body", "caption"] as const,
  default: ["body"],
  display: "typographyVariant",
  getOptionLabel: (value) => ({ heading: "Heading", body: "Body", caption: "Caption" })[value],
  getOptionPreview: (value) => ({ className: `app-type-${value}` }),
});

export const basicDefinitions = withCatalogProps(coreQubixNodesCatalog, {
  text: { variant: appTypographyVariantField },
  richText: { variant: appTypographyVariantField },
});
