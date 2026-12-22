import {
  createSchemaFromFields,
  field,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";

const navItemSchema = createSchemaFromFields({
  label: field.text({ label: "Menu item text", default: "Health" }),
  href: field.link({ label: "Menu item URL", default: { href: "#" } }),
});

export const heroSectionCatalogProps = {
  brandName: field.text({ label: "Brand name", default: "Kaleida" }),
  navItems: field.list({
    label: "Navigation",
    itemSchema: navItemSchema,
    getOptionLabel: (item) => String((item as { label?: string }).label ?? "Link"),
    default: [
      { label: "Health", href: { href: "#" } },
      { label: "Travel", href: { href: "#" } },
      { label: "Car", href: { href: "#" } },
      { label: "Home", href: { href: "#" } },
      { label: "Life", href: { href: "#" } },
      { label: "Income", href: { href: "#" } },
    ],
  }),
  headerCtaLabel: field.text({ label: "Top bar button text", default: "Find cover" }),
  headerCtaHref: field.link({ label: "Top bar button URL", default: { href: "#" } }),
  heading: field.text({
    label: "Heading",
    default: "Clarity You Can Trust in Health Insurance",
  }),
  description: field.textarea({
    label: "Description",
    default:
      "We make health insurance simple and transparent. Compare plans, understand your cover, and find the right protection for you and your family.",
  }),
  image: field.url({
    accept: ["image/*"],
    label: "Hero image",
    default: "https://placehold.jp/6b3fa0/ffffff/800x600.png?text=Hero",
    responsive: false,
  }),
  primaryButtonLabel: field.text({ label: "Hero green button text", default: "Find cover" }),
  primaryButtonHref: field.link({ label: "Hero green button URL", default: { href: "#" } }),
  secondaryButtonLabel: field.text({ label: "Hero outline button text", default: "Get a quote" }),
  secondaryButtonHref: field.link({
    label: "Hero outline button URL",
    default: { href: "modal://quote-modal" },
  }),
} as const;

export type HeroSectionProps = InferPropsFromFieldDefinitions<typeof heroSectionCatalogProps>;
