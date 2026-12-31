/* eslint-disable react-refresh/only-export-components */

import { useState } from "react";

import { getQubixRootProps, responsiveClass } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

import { Cm, CodeBlock, Kw, Str } from "../components/CodeBlock";
import { Container } from "../components/Container";
import { NestingTreeMock } from "../components/NestingTreeMock";
import { SectionHeading } from "../components/SectionHeading";
import { useInView } from "../hooks/useInView";
import { useLayoutMode } from "../hooks/useLayoutMode";

const catalogSource = `import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";

import { Tabs } from "./blocks/Tabs/Tabs";
import { tabsCatalogProps } from "./blocks/Tabs/types";

export const catalog = defineCatalog([
  defineBlock({
    type: "tabs",
    name: "Tabs",
    component: Tabs,
    props: tabsCatalogProps,
    slot: { titlePrefix: "Tab" },
    defaultChildren: (create) => [
      create("box", { children: [create("text", { props: { text: "Tab 1" } })] }),
      create("box", { children: [create("text", { props: { text: "Tab 2" } })] }),
    ],
  }),
]);`;
const tabsSource = `import {
  type QubixRootProps,
  QubixSlotPanels,
  useSlotItems,
  useSlotActiveKey,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
import { useMemo } from "react";

import { type TabsProps } from "./types";

type TabsComponentProps = Partial<TabsProps> & SlotBlockProps & { rootProps: QubixRootProps };

export function Tabs({
  ariaLabel = "Tabs",
  rootProps,
  children,
  panelTitles,
  editorSlotBlockId,
  ...divProps
}: TabsComponentProps) {
  // Each child block → tab item with stable key (child.id) and title
  const items = useSlotItems(children, {
    parentBlockType: "tabs",
    titleOverrides: panelTitles,
  });

  const itemKeys = useMemo(() => items.map((item) => item.key), [items]);
  // Sync active tab across editor previews via editorSlotBlockId
  const [activeKey, setActiveKey] = useSlotActiveKey(editorSlotBlockId, itemKeys);

  return (
    <div {...rootProps} {...divProps}>
      <div role="tablist" aria-label={ariaLabel}>
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            id={"tab-" + item.key}
            aria-controls={"panel-" + item.key}
            aria-selected={item.key === activeKey}
            onClick={() => setActiveKey(item.key)}
          >
            {item.title}
          </button>
        ))}
      </div>

      <QubixSlotPanels
        items={items}
        activeKey={activeKey}
        keepMounted
        getPanelProps={({ key }) => ({
          id: "panel-" + key,
          "aria-labelledby": "tab-" + key,
        })}
      />
    </div>
  );
}`;
const COMPOSITION_CODE_TABS = [
  { id: "catalog", label: "catalog.tsx" },
  { id: "tabs", label: "Tabs.tsx" },
] as const;

type CompositionCodeTabId = (typeof COMPOSITION_CODE_TABS)[number]["id"];

export const compositionShowcaseSectionCatalogProps = {
  label: field.text({ label: "Section label", default: "Composition" }),
  title: field.text({
    label: "Section title",
    default: "Slots hold real layout, not placeholders",
  }),
  description: field.text({
    label: "Section description",
    default:
      "Box groups rows and stacks. A slot block such as Tabs takes child boxes, so Text, Image, core blocks, or your kit can sit in each panel.",
  }),
} as const;

export type CompositionShowcaseSectionProps = InferPropsFromFieldDefinitions<
  typeof compositionShowcaseSectionCatalogProps
>;

type CompositionShowcaseSectionComponentProps = CompositionShowcaseSectionProps & {
  layout?: DeviceLayout;
  className?: string;
};

// Only the literals, comments and keywords in these two examples need highlighting.
const codeTokens = /(\/\/[^\n]*|"[^"\n]*"|\b(?:import|export|from|const|function|return|type)\b)/g;

function CompositionCodePanel({ tab }: { tab: CompositionCodeTabId }) {
  const catalog = tab === "catalog";
  const source = catalog ? catalogSource : tabsSource;

  return (
    <CodeBlock filename={catalog ? "catalog.tsx" : "Tabs.tsx"} size="showcase">
      {source.split(codeTokens).map((token, index) => {
        if (index % 2 === 0) return token;

        if (token.startsWith("//")) return <Cm key={index}>{token}</Cm>;

        if (token.startsWith('"')) return <Str key={index}>{token}</Str>;

        return <Kw key={index}>{token}</Kw>;
      })}
    </CodeBlock>
  );
}

export function CompositionShowcaseSection({
  label,
  title,
  description,
  layout,
  className,
}: CompositionShowcaseSectionComponentProps) {
  const mode = useLayoutMode();
  const { ref, isVisible } = useInView<HTMLElement>();
  const rootProps = getQubixRootProps(layout, { type: "docCompositionShowcaseSection" });
  const [activeCodeTab, setActiveCodeTab] = useState<CompositionCodeTabId>("catalog");

  return (
    <section
      {...rootProps}
      ref={ref}
      data-visible={isVisible}
      id="composition"
      className={`reveal-on-scroll section-pad bg-site-canvas ${className ?? ""}`}
    >
      <Container>
        <div className="feature-split">
          <div>
            <SectionHeading label={label} title={title} description={description} />
            <p className="mt-4 text-[15px] text-site-muted">
              The live kit example is in{" "}
              <a
                href="#design-system"
                className="text-site-accent underline-offset-4 hover:underline"
              >
                Design system
              </a>
              .
            </p>
            <div
              className={responsiveClass(mode, {
                base: "mt-8",
                mobile: "max-w-md",
                desktop: "max-w-lg",
              })}
            >
              <NestingTreeMock />
            </div>
          </div>

          <div>
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Composition code files"
            >
              {COMPOSITION_CODE_TABS.map((tab) => {
                const isActive = activeCodeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`composition-code-panel-${tab.id}`}
                    id={`composition-code-tab-${tab.id}`}
                    onClick={() => setActiveCodeTab(tab.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                      isActive
                        ? "border-site-accent-border bg-site-brand-soft text-site-ink"
                        : "border-site-line bg-site-surface text-site-muted hover:border-site-accent-border hover:text-site-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              id={`composition-code-panel-${activeCodeTab}`}
              role="tabpanel"
              aria-labelledby={`composition-code-tab-${activeCodeTab}`}
              className="tab-panel-enter mt-6"
              key={activeCodeTab}
            >
              <CompositionCodePanel tab={activeCodeTab} />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
