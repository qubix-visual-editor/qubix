/* eslint-disable react-refresh/only-export-components */

import { Check } from "lucide-react";

import { getQubixRootProps, buildListEditableTextPath } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import {
  createSchemaFromFields,
  field,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";

import { Container } from "../components/Container";
import { SectionHeading } from "../components/SectionHeading";
import { useInView } from "../hooks/useInView";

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
    title: "Mobile and desktop on the same canvas",
    description: "Switch the preview without leaving the page you are editing.",
  },
  {
    icon: "GripVertical",
    title: "Drag from the catalog onto the page",
    description: "Blocks come from your catalog and land where you drop them.",
  },
  {
    icon: "TextCursor",
    title: "Edit text where it sits",
    description: "Click a field on the canvas and change it in place.",
  },
  {
    icon: "Layers",
    title: "Layers, selection, and resize handles",
    description: "Reorder structure in the tree and adjust the selected block.",
  },
  {
    icon: "SquareStack",
    title: "Modals in their own context",
    description: "Build overlays separately from the page layout.",
  },
  {
    icon: "Undo2",
    title: "Undo that matches the rest of the app",
    description: "History is there, and Cmd+Z does what you expect.",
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
  title: field.text({
    label: "Section title",
    default: "Edit the page the way you built it",
  }),
  description: field.text({
    label: "Section description",
    default:
      "The canvas is a workspace for structure, copy, and responsive layout. It stays close to the React tree underneath.",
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
    <div className="product-window" aria-hidden>
      <div className="flex items-center justify-between border-b border-site-line bg-site-surface px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-site-brand-soft px-2 py-0.5 text-[12px] font-medium text-site-accent">
            Desktop
          </span>
          <span className="rounded-full border border-site-line px-2 py-0.5 text-[12px] text-site-muted">
            Mobile
          </span>
        </div>
        <span className="text-[12px] text-site-muted">Canvas</span>
      </div>
      <div className="canvas-mock-body">
        <div className="canvas-mock-layers space-y-1 bg-site-surface-muted p-3">
          {["Hero", "Features", "CTA"].map((label, i) => (
            <div
              key={label}
              className={`rounded-[8px] px-2 py-1.5 text-[12px] ${
                i === 0 ? "bg-site-brand-soft font-medium text-site-ink" : "text-site-muted"
              }`}
            >
              {label}
            </div>
          ))}
        </div>
        <div className="relative bg-site-canvas p-5">
          <div className="rounded-[10px] border border-dashed border-site-accent-border bg-site-surface p-4">
            <div className="h-3 w-32 rounded-full bg-site-accent/35" />
            <div className="mt-3 h-2 w-48 max-w-full rounded-full bg-site-line" />
            <div className="mt-2 h-2 w-36 max-w-full rounded-full bg-site-line" />
            <div className="mt-4 flex gap-2">
              <div className="h-7 w-20 rounded-[8px] bg-site-btn" />
              <div className="h-7 w-16 rounded-[8px] border border-site-line" />
            </div>
          </div>
          <div className="absolute right-4 top-4 size-3 rounded-[3px] border-2 border-site-accent bg-site-canvas" />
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
  const { ref, isVisible } = useInView<HTMLElement>();
  const rootProps = getQubixRootProps(layout, {
    type: "docCanvasShowcaseSection",
  });

  return (
    <section
      {...rootProps}
      ref={ref}
      data-visible={isVisible}
      className={`reveal-on-scroll section-pad bg-site-canvas ${className ?? ""}`}
    >
      <Container>
        <div className="feature-split feature-split-rev">
          <div>
            <SectionHeading label={label} title={title} description={description} />
            <ul className="check-list">
              {items.map((item, index) => (
                <li key={`${item.title}-${index}`}>
                  <Check aria-hidden />
                  <div>
                    <strong data-editable-text={buildListEditableTextPath("items", "title", index)}>
                      {item.title}
                    </strong>
                    {" — "}
                    <span
                      data-editable-text={buildListEditableTextPath("items", "description", index)}
                    >
                      {item.description}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <CanvasFrameMock />
        </div>
      </Container>
    </section>
  );
}
