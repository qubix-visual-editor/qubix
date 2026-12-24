/* eslint-disable react-refresh/only-export-components */

import { useMemo, type ReactNode } from "react";

import {
  getQubixRootProps,
  useDevice,
  useRenderQubixNode,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";
import type { QubixNode } from "@qubix-editor/editor/validation";

import { Container } from "../components/Container";
import { SectionHeading } from "../components/SectionHeading";
import { useInView } from "../hooks/useInView";

export const designSystemShowcaseSectionCatalogProps = {
  label: field.text({ label: "Section label", default: "Design system" }),
  title: field.text({
    label: "Section title",
    default: "Drop in your UI kit",
  }),
  description: field.text({
    label: "Section description",
    default:
      "shadcn is only an example. Register your components as catalog nodes, nest them in slots, and ship the same tree editors compose on the canvas.",
  }),
  canvasCaption: field.text({
    label: "Canvas caption",
    default: "Live tree — Card → Tabs → primitives → Dialog",
  }),
} as const;

export type DesignSystemShowcaseSectionProps = InferPropsFromFieldDefinitions<
  typeof designSystemShowcaseSectionCatalogProps
>;

type DesignSystemShowcaseSectionComponentProps = DesignSystemShowcaseSectionProps &
  SlotBlockProps & {
    layout?: DeviceLayout;
    className?: string;
  };

function isQubixNodeChildren(
  children: ReactNode | ReactNode[] | QubixNode[] | undefined,
): children is QubixNode[] {
  if (!Array.isArray(children) || children.length === 0) {
    return false;
  }

  return children.every(
    (child) => typeof child === "object" && child !== null && "id" in child && "type" in child,
  );
}

export function DesignSystemShowcaseSection({
  label,
  title,
  description,
  canvasCaption,
  layout,
  children,
  className,
}: DesignSystemShowcaseSectionComponentProps) {
  const { ref, isVisible } = useInView<HTMLElement>();
  const rootProps = getQubixRootProps(layout, { type: "docDesignSystemShowcaseSection" });
  const device = useDevice();
  const renderQubixNode = useRenderQubixNode();

  const canvasContent = useMemo(() => {
    if (!isQubixNodeChildren(children)) {
      return children;
    }

    return children.map((child) => (
      <div key={child.id}>{renderQubixNode(child, { mode: device })}</div>
    ));
  }, [children, device, renderQubixNode]);

  return (
    <section
      {...rootProps}
      ref={ref}
      data-visible={isVisible}
      id="design-system"
      className={`reveal-on-scroll border-t border-site-line bg-site-surface py-24 sm:py-28 ${className ?? ""}`}
    >
      <Container>
        <SectionHeading label={label} title={title} description={description} />

        <div className="mt-14 overflow-hidden rounded-[6px] border border-site-line bg-site-canvas shadow-[0_16px_48px_rgb(0_0_0/0.08)]">
          <div className="flex items-center justify-between gap-3 border-b border-site-line bg-site-surface px-4 py-2.5">
            <span
              className="font-mono text-[11px] text-site-muted"
              data-editable-text="canvasCaption"
            >
              {canvasCaption}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-site-muted">
              Your catalog
            </span>
          </div>
          <div className="min-w-0 p-5 sm:p-8">{canvasContent}</div>
        </div>
      </Container>
    </section>
  );
}

export const designSystemShowcaseSectionDefaultProps: DesignSystemShowcaseSectionProps = {
  label: "Design system",
  title: "Drop in your UI kit",
  description:
    "shadcn is only an example. Register your components as catalog nodes, nest them in slots, and ship the same tree editors compose on the canvas.",
  canvasCaption: "Live tree — Card → Tabs → primitives → Dialog",
};

export function DesignSystemShowcase() {
  return <DesignSystemShowcaseSection {...designSystemShowcaseSectionDefaultProps} />;
}
