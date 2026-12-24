import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

export const splitFeatureSectionCatalogProps = {
  heading: field.text({
    label: "Heading",
    default: "Switch to our health insurance to earn points",
  }),
  finePrint: field.textarea({
    label: "Fine print",
    default:
      "Points are earned on eligible policies. Terms and conditions apply. See full details on our rewards page.",
  }),
  image: field.url({
    accept: ["image/*"],
    label: "Banner image",
    default: "https://placehold.jp/6b3fa0/ffffff/1200x400.png?text=Promo",
    responsive: false,
  }),
} as const;

export type SplitFeatureSectionProps = InferPropsFromFieldDefinitions<
  typeof splitFeatureSectionCatalogProps
>;
