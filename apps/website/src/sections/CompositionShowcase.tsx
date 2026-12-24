/* eslint-disable react-refresh/only-export-components */

import { useState } from "react";

import { getQubixRootProps, responsiveClass } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

import { Cm, CodeBlock, Fn, Kw, Str } from "../components/CodeBlock";
import { Container } from "../components/Container";
import { NestingTreeMock } from "../components/NestingTreeMock";
import { SectionHeading } from "../components/SectionHeading";
import { useInView } from "../hooks/useInView";
import { useLayoutMode } from "../hooks/useLayoutMode";

const compositionCopyText = `import { defineQubixNodes } from "@qubix-editor/editor/runtime";

import { Tabs } from "./blocks/Tabs/Tabs";
import { tabsCatalogProps } from "./blocks/Tabs/types";

export const catalog = defineQubixNodes({
  tabs: {
    component: Tabs,
    props: tabsCatalogProps,
    slot: { titlePrefix: "Tab" },
    defaultChildren: (create) => [
      create("box", {}, {}, [create("text", { text: "Tab 1" })]),
      create("box", {}, {}, [create("text", { text: "Tab 2" })]),
    ],
  },
});`;

const tabsCopyText = `import {
  getQubixRootProps,
  useLabeledSlotItems,
  useSlotActiveKey,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
import { useMemo } from "react";

import { type TabsProps } from "./types";

type TabsComponentProps = TabsProps & SlotBlockProps;

export function Tabs({
  ariaLabel = "Tabs",
  layout,
  children,
  panelTitles,
  editorSlotBlockId,
  ...divProps
}: TabsComponentProps) {
  // Each child block → tab item with stable key (child.id) and title
  const items = useLabeledSlotItems({
    children,
    parentBlockType: "tabs",
    titleOverrides: panelTitles,
  });

  const itemKeys = useMemo(() => items.map((item) => item.key), [items]);
  // Sync active tab across editor previews via editorSlotBlockId
  const [activeKey, setActiveKey] = useSlotActiveKey(editorSlotBlockId, itemKeys);
  const activeItem = items.find((item) => item.key === activeKey) ?? items[0];

  return (
    <div {...getQubixRootProps(layout, { type: "tabs" })} {...divProps}>
      <div role="tablist" aria-label={ariaLabel}>
        {items.map((item) => (
          <button
            key={item.key}
            role="tab"
            aria-selected={item.key === activeKey}
            onClick={() => setActiveKey(item.key)}
          >
            {item.title}
          </button>
        ))}
      </div>

      {activeItem ? (
        <div role="tabpanel" key={activeItem.key}>
          {/* Render active slot child */}
          {activeItem.content}
        </div>
      ) : null}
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
    default: "Nest Box inside Slots",
  }),
  description: field.text({
    label: "Section description",
    default:
      "Box groups layout. Slot blocks like Tabs accept child boxes — drop Text, Image, core blocks, or your own kit inside each panel.",
  }),
} as const;

export type CompositionShowcaseSectionProps = InferPropsFromFieldDefinitions<
  typeof compositionShowcaseSectionCatalogProps
>;

type CompositionShowcaseSectionComponentProps = CompositionShowcaseSectionProps & {
  layout?: DeviceLayout;
  className?: string;
};

function CatalogPanel() {
  return (
    <CodeBlock filename="catalog.tsx" size="showcase" copyText={compositionCopyText}>
      <Kw>import</Kw> {"{ defineQubixNodes }"} <Kw>from</Kw>{" "}
      <Str>"@qubix-editor/editor/runtime"</Str>;{"\n\n"}
      <Kw>import</Kw> {"{ Tabs }"} <Kw>from</Kw> <Str>"./blocks/Tabs/Tabs"</Str>;{"\n"}
      <Kw>import</Kw> {"{ tabsCatalogProps }"} <Kw>from</Kw> <Str>"./blocks/Tabs/types"</Str>;
      {"\n\n"}
      <Kw>export const</Kw> catalog = <Fn>defineQubixNodes</Fn>({"{\n  "})
      <Cm>{"// Slot block — each child becomes a tab panel"}</Cm>
      {"\n  "}
      <Fn>tabs</Fn>
      {": {"}
      {"\n    "}
      <Fn>component</Fn>
      {": "}
      <Fn>Tabs</Fn>
      {","}
      {"\n    "}
      <Fn>props</Fn>
      {": "}
      <Fn>tabsCatalogProps</Fn>
      {","}
      {"\n    "}
      <Fn>slot</Fn>
      {": { "}
      <Fn>titlePrefix</Fn>
      {": "}
      <Str>Tab</Str>
      {" },"}
      {"\n    "}
      <Fn>defaultChildren</Fn>
      {": ("}
      <Fn>create</Fn>
      {") => ["}
      {"\n      "}
      <Fn>create</Fn>
      {"("}
      <Str>box</Str>
      {", {}, {}, ["}
      <Fn>create</Fn>
      {"("}
      <Str>text</Str>
      {", { "}
      <Fn>text</Fn>
      {": "}
      <Str>Tab 1</Str>
      {" })"}
      {"]),"}
      {"\n      "}
      <Fn>create</Fn>
      {"("}
      <Str>box</Str>
      {", {}, {}, ["}
      <Fn>create</Fn>
      {"("}
      <Str>text</Str>
      {", { "}
      <Fn>text</Fn>
      {": "}
      <Str>Tab 2</Str>
      {" })"}
      {"]),"}
      {"\n    ],"}
      {"\n  },"}
      {"\n})"}
    </CodeBlock>
  );
}

function TabsPanel() {
  return (
    <CodeBlock filename="Tabs.tsx" size="showcase" copyText={tabsCopyText}>
      <Kw>import</Kw>{" "}
      {
        "{\n  getQubixRootProps,\n  useLabeledSlotItems,\n  useSlotActiveKey,\n  type SlotBlockProps,\n}"
      }{" "}
      <Kw>from</Kw> <Str>"@qubix-editor/editor/integration"</Str>;{"\n"}
      <Kw>import</Kw> {"{ useMemo }"} <Kw>from</Kw> <Str>"react"</Str>;{"\n\n"}
      <Kw>import</Kw> {"{ type TabsProps }"} <Kw>from</Kw> <Str>"./types"</Str>;{"\n\n"}
      <Kw>type</Kw> TabsComponentProps = TabsProps & SlotBlockProps;{"\n\n"}
      <Kw>export function</Kw> <Fn>Tabs</Fn>({"{\n  ariaLabel = "}
      <Str>"Tabs"</Str>
      {
        ",\n  layout,\n  children,\n  panelTitles,\n  editorSlotBlockId,\n  ...divProps\n}: TabsComponentProps) {"
      }
      {"\n  "}
      <Cm>{"// Each child block → tab item with stable key (child.id) and title"}</Cm>
      {"\n  "}
      <Kw>const</Kw> items = <Fn>useLabeledSlotItems</Fn>(
      {"{\n    children,\n    parentBlockType: "}
      <Str>"tabs"</Str>
      {",\n    titleOverrides: panelTitles,\n  });"}
      {"\n\n  "}
      <Kw>const</Kw> itemKeys = <Fn>useMemo</Fn>(() {"=> items.map((item) => item.key)"}, [items]);
      {"\n  "}
      <Cm>{"// Sync active tab across editor previews via editorSlotBlockId"}</Cm>
      {"\n  "}
      <Kw>const</Kw> [activeKey, setActiveKey] = <Fn>useSlotActiveKey</Fn>(editorSlotBlockId,
      itemKeys);{"\n  "}
      <Kw>const</Kw> activeItem = items.find((item) {"=> item.key === activeKey)"} ?? items[0];
      {"\n\n  "}
      <Kw>return</Kw> ({"\n    <div {..."}
      <Fn>getQubixRootProps</Fn>
      (layout, {"{ type: "}
      <Str>"tabs"</Str>
      {" }"}){" {...divProps}>"}
      {"\n      <div role="}
      <Str>"tablist"</Str>
      {" aria-label={ariaLabel}>"}
      {
        "\n        {items.map((item) => (\n          <button\n            key={item.key}\n            role="
      }
      <Str>"tab"</Str>
      {
        "\n            aria-selected={item.key === activeKey}\n            onClick={() => setActiveKey(item.key)}\n          >\n            {item.title}\n          </button>\n        ))}\n      </div>\n\n      {activeItem ? (\n        <div role="
      }
      <Str>"tabpanel"</Str>
      {" key={activeItem.key}>\n          "}
      <Cm>{"/* Render active slot child */"}</Cm>
      {"\n          {activeItem.content}\n        </div>\n      ) : null}\n    </div>\n  );\n}"}
    </CodeBlock>
  );
}

function CompositionCodePanel({ tab }: { tab: CompositionCodeTabId }) {
  switch (tab) {
    case "catalog":
      return <CatalogPanel />;
    case "tabs":
      return <TabsPanel />;
    default:
      return null;
  }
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
      className={`reveal-on-scroll border-t border-site-line bg-site-canvas py-24 sm:py-28 ${className ?? ""}`}
    >
      <Container>
        <SectionHeading label={label} title={title} description={description} />
        <p className="mt-3 text-sm text-site-muted">
          Live example with a third-party kit:{" "}
          <a href="#design-system" className="text-site-accent underline-offset-4 hover:underline">
            Design system
          </a>
          .
        </p>

        <div
          className={responsiveClass(mode, {
            base: "mt-14",
            mobile: "max-w-md",
            desktop: "max-w-lg",
          })}
        >
          <NestingTreeMock />
        </div>

        <div className="mt-12">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Composition code files">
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
                  className={`rounded-[4px] border px-3.5 py-1.5 font-mono text-xs font-medium transition-colors ${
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
      </Container>
    </section>
  );
}

export const compositionShowcaseSectionDefaultProps: CompositionShowcaseSectionProps = {
  label: "Composition",
  title: "Nest Box inside Slots",
  description:
    "Box groups layout. Slot blocks like Tabs accept child boxes — drop Text, Image, core blocks, or your own kit inside each panel.",
};

export function CompositionShowcase() {
  return <CompositionShowcaseSection {...compositionShowcaseSectionDefaultProps} />;
}
