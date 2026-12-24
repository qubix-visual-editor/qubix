/* eslint-disable react-refresh/only-export-components */

import { ArrowRight } from "lucide-react";
import { useState } from "react";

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

import { Button } from "../components/Button";
import { CodeBlock, Fn, Kw, Str } from "../components/CodeBlock";
import { Container } from "../components/Container";
import { SectionHeading } from "../components/SectionHeading";
import { useInView } from "../hooks/useInView";
import { useLayoutMode } from "../hooks/useLayoutMode";

const stepsDefaults = [
  {
    step: "01",
    title: "Define catalog",
    body: "Map React components to Zod field schemas. Your blocks, your types.",
  },
  {
    step: "02",
    title: "Edit visually",
    body: "Embed the authoring UI in admin. Drag blocks, edit inline, publish JSON.",
  },
  {
    step: "03",
    title: "Render runtime",
    body: "Validate once and ship pages without the editor bundle.",
  },
] as const;

type WorkflowStepId = (typeof stepsDefaults)[number]["step"];

const catalogCopyText = `import { defineQubixNodes } from "@qubix-editor/editor/runtime";
import { field } from "@qubix-editor/editor/schema";
import { HeroSection } from "./sections/Hero";

const hero = {
  component: HeroSection,
  props: {
    title: field.text({ default: "Hello" }),
  },
};

export const catalog = defineQubixNodes({ hero });`;

const editorCopyText = `import { createEditorFromCatalog } from "@qubix-editor/editor/editor";
import { catalog } from "./catalog";

const { renderEditor } = createEditorFromCatalog({ catalog });

renderEditor({
  persistence: {
    getConfig: () => fetchDraft(pageId),
    uploadFile: (file) => uploadAsset(file),
    onSaveDraft: (config) => saveDraft(pageId, config),
    onPublish: (config) => publish(pageId, config),
  },
  providerData: { products },
});`;

const runtimeCopyText = `import { createRendererFromCatalog } from "@qubix-editor/editor/runtime";
import { catalog } from "./catalog";

const { renderPage, validateConfig } = createRendererFromCatalog({ catalog });

const page = validateConfig(publishedJson);
if (page.success) {
  renderPage(page.data);
}`;

export const workflowShowcaseSectionCatalogProps = {
  label: field.text({ label: "Section label", default: "Workflow" }),
  title: field.text({
    label: "Section title",
    default: "Catalog → canvas → production",
  }),
  description: field.text({
    label: "Section description",
    default:
      "One source of truth for blocks. Wire the editor into your admin app and the runtime into your public site.",
  }),
  steps: field.list({
    label: "Steps",
    itemSchema: createSchemaFromFields({
      step: field.text({ label: "Step number", default: "01" }),
      title: field.text({ label: "Step title", default: "Define catalog" }),
      body: field.textarea({
        label: "Step description",
        default: "Map React components to Zod field schemas.",
      }),
    }),
    getOptionLabel: (item) => String((item as { title?: string }).title ?? "Step"),
    default: [...stepsDefaults],
  }),
} as const;

export type WorkflowShowcaseSectionProps = InferPropsFromFieldDefinitions<
  typeof workflowShowcaseSectionCatalogProps
>;

type WorkflowShowcaseSectionComponentProps = WorkflowShowcaseSectionProps & {
  layout?: DeviceLayout;
  className?: string;
};

function CatalogPanel() {
  return (
    <CodeBlock filename="catalog.tsx" size="showcase" copyText={catalogCopyText}>
      <Kw>import</Kw> {"{ defineQubixNodes }"} <Kw>from</Kw>{" "}
      <Str>"@qubix-editor/editor/runtime"</Str>;{"\n"}
      <Kw>import</Kw> {"{ field }"} <Kw>from</Kw> <Str>"@qubix-editor/editor/schema"</Str>;{"\n"}
      <Kw>import</Kw> {"{ HeroSection }"} <Kw>from</Kw> <Str>"./sections/Hero"</Str>;{"\n\n"}
      <Kw>const</Kw> hero = {"{"}
      {"\n  "}
      component: HeroSection,
      {"\n  "}
      props: {"{"}
      {"\n    "}
      title: <Fn>field.text</Fn>({"{ default: "}
      <Str>"Hello"</Str>
      {" }"}),
      {"\n  }"},{"\n}"};{"\n\n"}
      <Kw>export const</Kw> catalog = <Fn>defineQubixNodes</Fn>({"{ hero }"});
    </CodeBlock>
  );
}

function EditorPanel() {
  return (
    <CodeBlock filename="admin.tsx" size="showcase" copyText={editorCopyText}>
      <Kw>import</Kw> {"{ createEditorFromCatalog }"} <Kw>from</Kw>{" "}
      <Str>"@qubix-editor/editor/editor"</Str>;{"\n"}
      <Kw>import</Kw> {"{ catalog }"} <Kw>from</Kw> <Str>"./catalog"</Str>;{"\n\n"}
      <Kw>const</Kw> {"{ renderEditor }"} = <Fn>createEditorFromCatalog</Fn>({"{ catalog }"});
      {"\n\n"}
      <Fn>renderEditor</Fn>(
      {
        "{\n  persistence: {\n    getConfig: () => fetchDraft(pageId),\n    uploadFile: (file) => uploadAsset(file),\n    onSaveDraft: (config) => saveDraft(pageId, config),\n    onPublish: (config) => publish(pageId, config),\n  },\n  providerData: { products },\n}"
      }
      );
    </CodeBlock>
  );
}

function RuntimePanel() {
  return (
    <CodeBlock filename="site.tsx" size="showcase" copyText={runtimeCopyText}>
      <Kw>import</Kw> {"{ createRendererFromCatalog }"} <Kw>from</Kw>{" "}
      <Str>"@qubix-editor/editor/runtime"</Str>;{"\n"}
      <Kw>import</Kw> {"{ catalog }"} <Kw>from</Kw> <Str>"./catalog"</Str>;{"\n\n"}
      <Kw>const</Kw> {"{ renderPage, validateConfig }"} = <Fn>createRendererFromCatalog</Fn>(
      {"{ catalog }"});{"\n\n"}
      <Kw>const</Kw> page = <Fn>validateConfig</Fn>(publishedJson);{"\n"}
      <Kw>if</Kw> (page.success) {"{"}
      {"\n  "}
      <Fn>renderPage</Fn>(page.data);{"\n}"}
    </CodeBlock>
  );
}

function WorkflowPanel({ step }: { step: WorkflowStepId }) {
  switch (step) {
    case "01":
      return <CatalogPanel />;
    case "02":
      return <EditorPanel />;
    case "03":
      return <RuntimePanel />;
    default:
      return null;
  }
}

function resolveStepId(step: string, index: number): WorkflowStepId {
  if (step === "01" || step === "02" || step === "03") return step;
  const fallback = stepsDefaults[index]?.step ?? "01";
  return fallback;
}

export function WorkflowShowcaseSection({
  label,
  title,
  description,
  steps,
  layout,
  className,
}: WorkflowShowcaseSectionComponentProps) {
  const mode = useLayoutMode();
  const { ref, isVisible } = useInView<HTMLElement>();
  const rootProps = getQubixRootProps(layout, { type: "docWorkflowShowcaseSection" });
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = Math.min(activeIndex, Math.max(steps.length - 1, 0));
  const activeStep = steps[safeIndex] ?? stepsDefaults[0];
  const activeStepId = resolveStepId(activeStep.step, safeIndex);

  return (
    <section
      {...rootProps}
      ref={ref}
      data-visible={isVisible}
      id="workflow"
      className={`reveal-on-scroll border-b border-site-line-subtle bg-site-canvas py-24 sm:py-28 ${
        className ?? ""
      }`}
    >
      <Container>
        <SectionHeading label={label} title={title} description={description} />

        <div
          className={responsiveClass(mode, {
            base: "mt-12 grid gap-0 border-b border-site-line",
            mobile: "grid-cols-1",
            desktop: "grid-cols-3",
          })}
          role="tablist"
          aria-label="Workflow steps"
        >
          {steps.map((item, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={`${item.step}-${index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="workflow-panel"
                id={`workflow-tab-${index}`}
                onClick={() => setActiveIndex(index)}
                className={`relative px-1 py-5 text-left transition-colors sm:py-6 ${
                  isActive ? "text-site-ink" : "text-site-muted hover:text-site-ink"
                } ${
                  index > 0
                    ? responsiveClass(mode, {
                        mobile: "",
                        desktop: "border-l border-site-line-subtle pl-6",
                      })
                    : ""
                }`}
              >
                {isActive ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-site-accent" aria-hidden />
                ) : null}
                <span
                  className={`font-mono text-[11px] font-semibold tracking-wide ${
                    isActive ? "text-site-accent" : "text-site-muted"
                  }`}
                  data-editable-text={buildListEditableTextPath("steps", "step", index)}
                >
                  {item.step}
                </span>
                <h3
                  className="mt-2 text-base font-semibold tracking-tight"
                  data-editable-text={buildListEditableTextPath("steps", "title", index)}
                >
                  {item.title}
                </h3>
                <p
                  className="mt-1.5 text-sm leading-6 text-site-muted"
                  data-editable-text={buildListEditableTextPath("steps", "body", index)}
                >
                  {item.body}
                </p>
              </button>
            );
          })}
        </div>

        <div
          id="workflow-panel"
          role="tabpanel"
          aria-labelledby={`workflow-tab-${safeIndex}`}
          className="tab-panel-enter mt-6"
          key={activeStepId}
        >
          <WorkflowPanel step={activeStepId} />
        </div>

        {activeStepId === "02" ? (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button href="/demo" size="sm" className="px-4">
              Open editor demo
              <ArrowRight className="size-3.5" aria-hidden />
            </Button>
            <p className="text-sm text-site-muted">See the live authoring UI — not a screenshot.</p>
          </div>
        ) : null}
      </Container>
    </section>
  );
}

export const workflowShowcaseSectionDefaultProps: WorkflowShowcaseSectionProps = {
  label: "Workflow",
  title: "Catalog → canvas → production",
  description:
    "One source of truth for blocks. Wire the editor into your admin app and the runtime into your public site.",
  steps: [...stepsDefaults],
};

export function WorkflowShowcase() {
  return <WorkflowShowcaseSection {...workflowShowcaseSectionDefaultProps} />;
}
