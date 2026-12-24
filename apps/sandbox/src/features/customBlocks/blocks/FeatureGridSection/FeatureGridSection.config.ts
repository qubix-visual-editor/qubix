import {
  createSchemaFromFields,
  field,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";

const featureItemSchema = createSchemaFromFields({
  icon: field.select({
    label: "Icon",
    options: ["heart", "bag", "document"] as const,
    default: "heart",
    responsive: false,
  }),
  title: field.text({ label: "Title", default: "Find the cover right for you" }),
  description: field.textarea({
    label: "Description",
    default:
      "Compare plans side by side and understand exactly what you're covered for before you commit.",
  }),
});

export const featureGridSectionCatalogProps = {
  items: field.list({
    label: "Features",
    itemSchema: featureItemSchema,
    getOptionLabel: (item) => String((item as { title?: string }).title ?? "Feature"),
    default: [
      {
        icon: "heart",
        title: "Find the cover right for you",
        description:
          "Compare plans side by side and understand exactly what you're covered for before you commit.",
      },
      {
        icon: "bag",
        title: "Shop with confidence",
        description:
          "Our experts help you navigate options so you never pay for cover you don't need.",
      },
      {
        icon: "document",
        title: "Manage your policy easily",
        description: "Update your details, make claims, and track your benefits all in one place.",
      },
    ],
  }),
} as const;

export type FeatureGridSectionProps = InferPropsFromFieldDefinitions<
  typeof featureGridSectionCatalogProps
>;
