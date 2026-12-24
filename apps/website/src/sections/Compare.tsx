/* eslint-disable react-refresh/only-export-components */

import { AppWindow, ArrowRight, Check, Cloud, Hammer } from "lucide-react";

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

const compareIconMap = {
  Cloud,
  Hammer,
  AppWindow,
} as const;

const compareIconOptions = ["Cloud", "Hammer", "AppWindow"] as const;

export type CompareIconName = (typeof compareIconOptions)[number];

const rowsDefaults = [
  {
    icon: "Cloud",
    against: "Hosted builders",
    qubix: "Self-hosted by default",
    detail: "Your components, your data, your infra — nothing leaves your stack.",
  },
  {
    icon: "Hammer",
    against: "Hand-rolled CMS",
    qubix: "Skip months of admin UI",
    detail: "Visual editing and typed blocks included out of the box.",
  },
  {
    icon: "AppWindow",
    against: "Iframe builders",
    qubix: "Native React integration",
    detail: "No iframe tax on performance, styling, or developer experience.",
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
  title: field.text({ label: "Section title", default: "Why teams choose Qubix" }),
  description: field.text({
    label: "Section description",
    default: "Embed visual editing without trading away control of your product.",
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
      className={`reveal-on-scroll bg-site-canvas-deep py-24 sm:py-28 ${className ?? ""}`}
    >
      <Container>
        <SectionHeading label={label} title={title} description={description} />

        <ul className="mt-14 divide-y divide-site-line-subtle border-y border-site-line-subtle">
          {rows.map((row, index) => {
            const Icon = compareIconMap[row.icon as CompareIconName];
            return (
              <li key={`${row.against}-${index}`} className="group">
                <div
                  className={responsiveClass(mode, {
                    base: "flex gap-4 py-6",
                    mobile: "flex-col",
                    desktop: "flex-row items-center gap-6 py-7",
                  })}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-site-line text-site-muted">
                      <Icon className="size-4" strokeWidth={2} aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-site-muted">
                        Instead of
                      </p>
                      <p
                        className="mt-1 text-sm font-medium text-site-muted line-through decoration-site-line"
                        data-editable-text={buildListEditableTextPath("rows", "against", index)}
                      >
                        {row.against}
                      </p>
                    </div>
                  </div>

                  <div
                    className={responsiveClass(mode, {
                      base: "size-8 shrink-0 items-center justify-center rounded-[4px] border border-site-line text-site-muted",
                      mobile: "hidden",
                      desktop: "flex",
                    })}
                    aria-hidden
                  >
                    <ArrowRight className="size-3.5" strokeWidth={2.25} />
                  </div>

                  <div className="min-w-0 flex-[1.35]">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[4px] bg-site-accent text-site-accent-foreground">
                        <Check className="size-3" strokeWidth={2.5} aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <h3
                          className="text-sm font-semibold tracking-tight text-site-ink"
                          data-editable-text={buildListEditableTextPath("rows", "qubix", index)}
                        >
                          {row.qubix}
                        </h3>
                        <p
                          className="mt-1.5 text-sm leading-6 text-site-muted"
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

export const compareSectionDefaultProps: CompareSectionProps = {
  label: "Compare",
  title: "Why teams choose Qubix",
  description: "Embed visual editing without trading away control of your product.",
  rows: [...rowsDefaults],
};

export function Compare() {
  return <CompareSection {...compareSectionDefaultProps} />;
}
