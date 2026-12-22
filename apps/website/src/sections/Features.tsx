/* eslint-disable react-refresh/only-export-components */

import {
  Boxes,
  CheckCircle2,
  Database,
  Layers,
  MonitorSmartphone,
  Settings,
  ShieldCheck,
  Split,
} from "lucide-react";

import { getQubixRootProps, buildListEditableTextPath } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import {
  createSchemaFromFields,
  field,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";

import { BundleSizePreview } from "../components/BundleSizePreview";
import { Container } from "../components/Container";
import { SectionHeading } from "../components/SectionHeading";
import { useInView } from "../hooks/useInView";

const featureIconMap = {
  Split,
  ShieldCheck,
  CheckCircle2,
  Database,
  MonitorSmartphone,
  Layers,
  Settings,
  Boxes,
} as const;

const featureIconOptions = [
  "Split",
  "ShieldCheck",
  "CheckCircle2",
  "Database",
  "MonitorSmartphone",
  "Layers",
  "Settings",
  "Boxes",
] as const;

export type FeatureIconName = (typeof featureIconOptions)[number];

const cardLayoutOptions = ["default", "heroLarge", "mdColSpan2"] as const;

const featureVariantOptions = ["outline", "accent", "light"] as const;

const featureItemSchema = createSchemaFromFields({
  icon: field.select({
    label: "Icon",
    options: featureIconOptions,
    default: "Split",
    responsive: false,
  }),
  title: field.text({ label: "Title", default: "Feature title" }),
  description: field.textarea({ label: "Description", default: "Feature description" }),
  variant: field.select({
    label: "Card variant",
    options: featureVariantOptions,
    default: "outline",
    responsive: false,
  }),
  cardLayout: field.select({
    label: "Card layout",
    options: cardLayoutOptions,
    default: "default",
    responsive: false,
  }),
});

/** Four strong platform points — catalog still supports more items. */
const featuresDefaults = [
  {
    icon: "Split",
    title: "Production never loads the editor",
    description:
      "Editor and runtime ship separately. The public site keeps the page runtime; the authoring UI stays out of that bundle.",
    variant: "accent",
    cardLayout: "heroLarge",
  },
  {
    icon: "ShieldCheck",
    title: "Catalogs stay typed",
    description:
      "Each block has a Zod schema. Props are inferred, and config is checked when you edit and when you render.",
    variant: "outline",
    cardLayout: "default",
  },
  {
    icon: "Layers",
    title: "The canvas is the page",
    description:
      "Layers, drag-and-drop, inline text, modal contexts, and undo with the shortcuts people already use.",
    variant: "outline",
    cardLayout: "default",
  },
  {
    icon: "Boxes",
    title: "Your components, not a kit",
    description:
      "Register blocks from your design system. Pass app context through providerData instead of wrapping everything in an iframe.",
    variant: "outline",
    cardLayout: "default",
  },
];

export const featuresSectionCatalogProps = {
  label: field.text({ label: "Section label", default: "Platform" }),
  title: field.text({
    label: "Section title",
    default: "The parts you only notice when they are missing",
  }),
  description: field.text({
    label: "Section description",
    default: "Small things a visual editor has to get right if it lives inside your product.",
  }),
  items: field.list({
    label: "Feature cards",
    itemSchema: featureItemSchema,
    getOptionLabel: (item) => String((item as { title?: string }).title ?? "Feature"),
    default: featuresDefaults,
  }),
} as const;

export type FeaturesSectionProps = InferPropsFromFieldDefinitions<
  typeof featuresSectionCatalogProps
>;

type FeaturesSectionComponentProps = FeaturesSectionProps & {
  layout?: DeviceLayout;
  className?: string;
};

export function FeaturesSection({
  label,
  title,
  description,
  items,
  layout,
  className,
}: FeaturesSectionComponentProps) {
  const { ref, isVisible } = useInView<HTMLElement>();
  const rootProps = getQubixRootProps(layout, { type: "docFeaturesSection" });
  const trailingCount = items.filter((entry) => entry.cardLayout !== "heroLarge").length;

  return (
    <section
      {...rootProps}
      ref={ref}
      data-visible={isVisible}
      id="features"
      className={`reveal-on-scroll section-pad bg-site-canvas ${className ?? ""}`}
    >
      <Container>
        <SectionHeading label={label} title={title} description={description} />

        <ul className="detail-grid">
          {items.map((item, index) => {
            const Icon = featureIconMap[item.icon as FeatureIconName];
            const isHeroCard = item.cardLayout === "heroLarge";
            const spanLast = !isHeroCard && trailingCount % 2 === 1 && index === items.length - 1;

            return (
              <li
                key={`${item.title}-${index}`}
                className={isHeroCard || spanLast ? "feature-span" : undefined}
              >
                <div className={isHeroCard ? "feature-hero-grid" : undefined}>
                  <div>
                    {Icon ? (
                      <span className="mb-3 inline-flex text-site-accent">
                        <Icon className="size-4" aria-hidden />
                      </span>
                    ) : null}
                    <h3
                      className="text-[15.5px] font-semibold tracking-[-0.01em] text-site-ink"
                      data-editable-text={buildListEditableTextPath("items", "title", index)}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-1.5 text-[13.5px] leading-[1.55] text-site-muted"
                      data-editable-text={buildListEditableTextPath("items", "description", index)}
                    >
                      {item.description}
                    </p>
                  </div>
                  {isHeroCard ? (
                    <div className="min-w-0">
                      <BundleSizePreview layout="hero" />
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
