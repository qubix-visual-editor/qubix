import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

export const pricingSectionCatalogProps = {
  heading: field.text({
    label: "Heading",
    default: "Your partner in health for over 75 years",
  }),
  description: field.textarea({
    label: "Description",
    default:
      "We've been helping Australians find the right health cover since 1948. Our team of experts is here to guide you every step of the way — from choosing a plan to making a claim.",
  }),
  image: field.url({
    accept: ["image/*"],
    label: "Footer image",
    default: "https://placehold.jp/6b3fa0/ffffff/600x500.png?text=Footer",
    responsive: false,
  }),
} as const;

export type PricingSectionProps = InferPropsFromFieldDefinitions<typeof pricingSectionCatalogProps>;
