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

import {
  getQubixRootProps,
  buildListEditableTextPath,
  responsiveClass,
} from "@qubix-editor/editor/integration";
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
import { useLayoutMode } from "../hooks/useLayoutMode";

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
    title: "Headless by design",
    description:
      "Editor and runtime are separate packages. Production never loads the authoring UI — peer deps, tree-shakeable entries, analyzable chunks.",
    variant: "accent",
    cardLayout: "heroLarge",
  },
  {
    icon: "ShieldCheck",
    title: "Type-safe catalogs",
    description:
      "Zod schemas with inferred props for every block. Config validated at edit and render time.",
    variant: "outline",
    cardLayout: "default",
  },
  {
    icon: "Layers",
    title: "Pro canvas",
    description:
      "Layers, drag-and-drop, inline edit, modal contexts, and undo/redo with shortcuts.",
    variant: "outline",
    cardLayout: "default",
  },
  {
    icon: "Boxes",
    title: "Your components",
    description:
      "Blocks from your design system. No walled garden — inject context via providerData.",
    variant: "outline",
    cardLayout: "default",
  },
];

export const featuresSectionCatalogProps = {
  label: field.text({ label: "Section label", default: "Platform" }),
  title: field.text({ label: "Section title", default: "Built for teams who ship in React" }),
  description: field.text({
    label: "Section description",
    default:
      "Everything you need to embed visual editing — without giving up ownership of your stack.",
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
  const mode = useLayoutMode();
  const { ref, isVisible } = useInView<HTMLElement>();
  const rootProps = getQubixRootProps(layout, { type: "docFeaturesSection" });

  return (
    <section
      {...rootProps}
      ref={ref}
      data-visible={isVisible}
      id="features"
      className={`reveal-on-scroll border-y border-site-line-subtle bg-site-canvas py-24 sm:py-28 ${className ?? ""}`}
    >
      <Container>
        <SectionHeading label={label} title={title} description={description} />

        <ul className="mt-14 divide-y divide-site-line-subtle border-y border-site-line-subtle">
          {items.map((item, index) => {
            const Icon = featureIconMap[item.icon as FeatureIconName];
            const isHeroCard = item.cardLayout === "heroLarge";

            return (
              <li
                key={`${item.title}-${index}`}
                className={responsiveClass(mode, {
                  base: "gap-8 py-8 sm:py-10",
                  mobile: "flex flex-col",
                  desktop: isHeroCard ? "grid grid-cols-[1fr_1.1fr] items-start" : "flex",
                })}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-4">
                    {Icon ? (
                      <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-site-line text-site-accent">
                        <Icon className="size-4" aria-hidden />
                      </span>
                    ) : null}
                    <div className="min-w-0">
                      <h3
                        className="text-lg font-semibold tracking-tight text-site-ink"
                        data-editable-text={buildListEditableTextPath("items", "title", index)}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="mt-2 max-w-xl text-sm leading-6 text-site-muted sm:text-base sm:leading-7"
                        data-editable-text={buildListEditableTextPath(
                          "items",
                          "description",
                          index,
                        )}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
                {isHeroCard ? (
                  <div className="min-w-0">
                    <BundleSizePreview layout="hero" />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

export const featuresSectionDefaultProps: FeaturesSectionProps = {
  label: "Platform",
  title: "Built for teams who ship in React",
  description:
    "Everything you need to embed visual editing — without giving up ownership of your stack.",
  items: featuresDefaults,
};

export function Features() {
  return <FeaturesSection {...featuresSectionDefaultProps} />;
}
