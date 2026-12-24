/* eslint-disable react-refresh/only-export-components */

import {
  GripVertical,
  Layers,
  MonitorSmartphone,
  SquareStack,
  TextCursor,
  Undo2,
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

import { Container } from "../components/Container";
import { SectionHeading } from "../components/SectionHeading";
import { useInView } from "../hooks/useInView";
import { useLayoutMode } from "../hooks/useLayoutMode";

const canvasFeatureIconMap = {
  MonitorSmartphone,
  GripVertical,
  TextCursor,
  Layers,
  SquareStack,
  Undo2,
} as const;

const canvasFeatureIconOptions = [
  "MonitorSmartphone",
  "GripVertical",
  "TextCursor",
  "Layers",
  "SquareStack",
  "Undo2",
] as const;

export type CanvasFeatureIconName = (typeof canvasFeatureIconOptions)[number];

const showcaseDefaults = [
  {
    icon: "MonitorSmartphone",
    title: "Dual mobile and desktop viewports",
    description: "Switch between mobile and desktop preview without leaving the canvas.",
  },
  {
    icon: "GripVertical",
    title: "Drag-and-drop from components panel",
    description: "Pull blocks from your catalog and drop them directly onto the page.",
  },
  {
    icon: "TextCursor",
    title: "Inline text editing on canvas",
    description: "Click any text field on the canvas and edit in place — no sidebar round-trip.",
  },
  {
    icon: "Layers",
    title: "Selection, resize handles, layers tree",
    description: "Select blocks, resize with handles, and reorder structure in the layers panel.",
  },
  {
    icon: "SquareStack",
    title: "Modal contexts for overlays",
    description:
      "Build overlays and dialogs in isolated modal contexts, separate from page layout.",
  },
  {
    icon: "Undo2",
    title: "Undo/redo with shortcuts",
    description: "Full history with keyboard shortcuts — Cmd+Z works like you'd expect.",
  },
] as const;

const showcaseItemSchema = createSchemaFromFields({
  icon: field.select({
    label: "Icon",
    options: canvasFeatureIconOptions,
    default: "MonitorSmartphone",
    responsive: false,
  }),
  title: field.text({ label: "Title", default: "Canvas feature" }),
  description: field.textarea({
    label: "Description",
    default: "Feature description",
  }),
});

export const canvasShowcaseSectionCatalogProps = {
  label: field.text({ label: "Section label", default: "Canvas" }),
  title: field.text({ label: "Section title", default: "Editing that matches how you build" }),
  description: field.text({
    label: "Section description",
    default:
      "A focused workspace for structure, content, and responsive layout — not a generic page builder.",
  }),
  items: field.list({
    label: "Canvas features",
    itemSchema: showcaseItemSchema,
    getOptionLabel: (item) => String((item as { title?: string }).title ?? "Feature"),
    default: [...showcaseDefaults],
  }),
} as const;

export type CanvasShowcaseSectionProps = InferPropsFromFieldDefinitions<
  typeof canvasShowcaseSectionCatalogProps
>;

type CanvasShowcaseSectionComponentProps = CanvasShowcaseSectionProps & {
  layout?: DeviceLayout;
  className?: string;
};

function CanvasFrameMock() {
  return (
    <div
      className="glow-border overflow-hidden rounded-[6px] border border-site-line bg-site-canvas-deep"
      aria-hidden
    >
      <div className="flex items-center justify-between border-b border-site-line bg-site-surface px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="rounded-[4px] bg-site-brand-soft px-2 py-0.5 font-mono text-[10px] text-site-accent">
            Desktop
          </span>
          <span className="rounded-[4px] border border-site-line-subtle px-2 py-0.5 font-mono text-[10px] text-site-muted">
            Mobile
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-site-muted">
          Canvas
        </span>
      </div>
      <div className="grid grid-cols-[140px_1fr] min-h-[220px]">
        <div className="space-y-1 border-r border-site-line bg-site-surface p-3">
          {["Hero", "Features", "CTA"].map((label, i) => (
            <div
              key={label}
              className={`rounded-[4px] px-2 py-1.5 font-mono text-[11px] ${
                i === 0 ? "bg-site-brand-soft text-site-ink" : "text-site-muted"
              }`}
            >
              {label}
            </div>
          ))}
        </div>
        <div className="relative bg-[linear-gradient(45deg,transparent_49%,color-mix(in_oklch,var(--qubix-border-subtle)_40%,transparent)_50%,transparent_51%)] bg-[length:16px_16px] p-5">
          <div className="rounded-[4px] border border-dashed border-site-accent-border bg-site-surface/80 p-4">
            <div className="h-3 w-32 rounded-[2px] bg-site-accent/40" />
            <div className="mt-3 h-2 w-48 max-w-full rounded-[2px] bg-site-line-subtle" />
            <div className="mt-2 h-2 w-36 max-w-full rounded-[2px] bg-site-line-subtle" />
            <div className="mt-4 flex gap-2">
              <div className="h-7 w-20 rounded-[4px] bg-site-accent/50" />
              <div className="h-7 w-16 rounded-[4px] border border-site-line" />
            </div>
          </div>
          <div className="absolute right-4 top-4 size-3 rounded-[2px] border-2 border-site-accent bg-site-canvas" />
        </div>
      </div>
    </div>
  );
}

export function CanvasShowcaseSection({
  label,
  title,
  description,
  items,
  layout,
  className,
}: CanvasShowcaseSectionComponentProps) {
  const mode = useLayoutMode();
  const { ref, isVisible } = useInView<HTMLElement>();
  const rootProps = getQubixRootProps(layout, {
    type: "docCanvasShowcaseSection",
  });

  return (
    <section
      {...rootProps}
      ref={ref}
      data-visible={isVisible}
      className={`reveal-on-scroll bg-site-canvas-deep py-24 sm:py-28 ${className ?? ""}`}
    >
      <Container>
        <SectionHeading label={label} title={title} description={description} />

        <div
          className={responsiveClass(mode, {
            base: "mt-14 gap-10",
            mobile: "flex flex-col",
            desktop: "grid grid-cols-[1.15fr_0.85fr] items-start",
          })}
        >
          <CanvasFrameMock />

          <ul className="space-y-5">
            {items.map((item, index) => {
              const Icon = canvasFeatureIconMap[item.icon as CanvasFeatureIconName];
              return (
                <li key={`${item.title}-${index}`} className="flex gap-3">
                  <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-site-line text-site-muted">
                    <Icon className="size-3.5" strokeWidth={2} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3
                      className="text-sm font-semibold tracking-tight text-site-ink"
                      data-editable-text={buildListEditableTextPath("items", "title", index)}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-1 text-sm leading-6 text-site-muted"
                      data-editable-text={buildListEditableTextPath("items", "description", index)}
                    >
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}

export const canvasShowcaseSectionDefaultProps: CanvasShowcaseSectionProps = {
  label: "Canvas",
  title: "Editing that matches how you build",
  description:
    "A focused workspace for structure, content, and responsive layout — not a generic page builder.",
  items: [...showcaseDefaults],
};

export function CanvasShowcase() {
  return <CanvasShowcaseSection {...canvasShowcaseSectionDefaultProps} />;
}
