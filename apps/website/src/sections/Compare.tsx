/* eslint-disable react-refresh/only-export-components */

import { Check } from "lucide-react";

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

import { Container } from "../components/Container";
import { SectionHeading } from "../components/SectionHeading";
import { useInView } from "../hooks/useInView";
import { useLayoutMode } from "../hooks/useLayoutMode";

const compareIconOptions = ["Cloud", "Hammer", "AppWindow"] as const;

export type CompareIconName = (typeof compareIconOptions)[number];

const rowsDefaults = [
  {
    icon: "Cloud",
    against: "Hosted builders",
    qubix: "The editor stays in your app",
    detail: "Your components, your data, and your infrastructure. Nothing has to leave the stack.",
  },
  {
    icon: "Hammer",
    against: "A CMS built from scratch",
    qubix: "The admin UI is already there",
    detail: "Visual editing and typed blocks come with the SDK.",
  },
  {
    icon: "AppWindow",
    against: "Iframe builders",
    qubix: "The page is native React",
    detail: "No iframe between your styles, your data, and the canvas.",
  },
] as const;

const rowItemSchema = createSchemaFromFields({
  icon: field.select({
    label: "Icon",
    options: compareIconOptions,
    default: "Cloud",
    responsive: false,
  }),
  against: field.text({ label: "Alternative", default: "Hosted builders" }),
  qubix: field.text({ label: "Qubix headline", default: "Self-hosted by default" }),
  detail: field.textarea({
    label: "Qubix detail",
    default: "Your components, your data, your infra.",
  }),
});

export const compareSectionCatalogProps = {
  label: field.text({ label: "Section label", default: "Compare" }),
  title: field.text({
    label: "Section title",
    default: "Keep the page inside the product",
  }),
  description: field.text({
    label: "Section description",
    default:
      "Visual editing without handing the site, the components, or the data to another tool.",
  }),
  rows: field.list({
    label: "Comparison rows",
    itemSchema: rowItemSchema,
    getOptionLabel: (item) => String((item as { against?: string }).against ?? "Row"),
    default: [...rowsDefaults],
  }),
} as const;

export type CompareSectionProps = InferPropsFromFieldDefinitions<typeof compareSectionCatalogProps>;

type CompareSectionComponentProps = CompareSectionProps & {
  layout?: DeviceLayout;
  className?: string;
};

export function CompareSection({
  label,
  title,
  description,
  rows,
  layout,
  className,
}: CompareSectionComponentProps) {
  const mode = useLayoutMode();
  const { ref, isVisible } = useInView<HTMLElement>();
  const rootProps = getQubixRootProps(layout, { type: "docCompareSection" });

  return (
    <section
      {...rootProps}
      ref={ref}
      data-visible={isVisible}
      className={`reveal-on-scroll section-pad bg-site-canvas ${className ?? ""}`}
    >
      <Container>
        <SectionHeading label={label} title={title} description={description} />

        <ul className="mt-12 divide-y divide-site-line border-y border-site-line">
          {rows.map((row, index) => {
            return (
              <li key={`${row.against}-${index}`}>
                <div
                  className={responsiveClass(mode, {
                    base: "flex gap-4 py-6",
                    mobile: "flex-col",
                    desktop: "flex-row items-start gap-10 py-7",
                  })}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] text-site-muted">Instead of</p>
                    <p
                      className="mt-1 text-[17px] font-medium text-site-ink"
                      data-editable-text={buildListEditableTextPath("rows", "against", index)}
                    >
                      {row.against}
                    </p>
                  </div>

                  <div className="min-w-0 flex-[1.35]">
                    <div className="flex items-start gap-2.5">
                      <Check className="mt-1 size-4 shrink-0 text-site-accent" aria-hidden />
                      <div className="min-w-0">
                        <h3
                          className="text-[17px] font-medium tracking-[-0.01em] text-site-ink"
                          data-editable-text={buildListEditableTextPath("rows", "qubix", index)}
                        >
                          {row.qubix}
                        </h3>
                        <p
                          className="mt-1.5 text-[15px] leading-6 text-site-muted"
                          data-editable-text={buildListEditableTextPath("rows", "detail", index)}
                        >
                          {row.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
