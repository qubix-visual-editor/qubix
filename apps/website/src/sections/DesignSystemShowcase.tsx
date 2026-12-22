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
    default: "Drop in the UI kit you already ship",
  }),
  description: field.text({
    label: "Section description",
    default:
      "shadcn is only the example on this page. Register your components as catalog nodes, nest them in slots, and render the same tree on the site.",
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
      className={`reveal-on-scroll section-pad bg-site-canvas ${className ?? ""}`}
    >
      <Container>
        <SectionHeading label={label} title={title} description={description} />

        <div className="product-window mt-12">
          <div className="flex items-center justify-between gap-3 border-b border-site-line bg-site-surface px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
            </div>
            <span
              className="truncate text-[12px] text-site-muted"
              data-editable-text="canvasCaption"
            >
              {canvasCaption}
            </span>
            <span className="text-[12px] text-site-muted">Your catalog</span>
          </div>
          <div className="design-canvas-pad min-w-0 bg-site-canvas">{canvasContent}</div>
        </div>
      </Container>
    </section>
  );
}
