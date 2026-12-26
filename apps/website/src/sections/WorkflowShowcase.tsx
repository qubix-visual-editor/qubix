/* eslint-disable react-refresh/only-export-components */

import { Check } from "lucide-react";
import { useState } from "react";

import { getQubixRootProps, buildListEditableTextPath } from "@qubix-editor/editor/integration";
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

const stepsDefaults = [
  {
    step: "01",
    title: "Define the catalog",
    body: "Map React components to Zod field schemas. Your blocks, your types.",
  },
  {
    step: "02",
    title: "Edit on the page",
    body: "Open the editor, drag blocks, change copy inline, and publish JSON.",
  },
  {
    step: "03",
    title: "Render without the editor",
    body: "Validate once and ship the page. Production never loads the authoring UI.",
  },
] as const;

type WorkflowStepId = (typeof stepsDefaults)[number]["step"];

const catalogCopyText = `import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import { field } from "@qubix-editor/editor/schema";
import { HeroSection } from "./sections/Hero";

const hero = defineBlock({
  type: "hero", name: "Hero",
  component: HeroSection,
  props: {
    title: field.text({ label: "Title", default: "Hello" }),
  },
});

export const catalog = defineCatalog([hero]);`;

const setup = `import { createQubix } from "@qubix-editor/editor/runtime";
import { catalog } from "./catalog";

const qubix = createQubix({ catalog });`;

const editablePage = `<qubix.Page config={page} onChange={update}>
  {canEdit && (
    <qubix.Editor onSave={save} onPublish={publish} />
  )}
</qubix.Page>`;

const publishedPage = `<qubix.Page config={page} />`;

export const workflowShowcaseSectionCatalogProps = {
  label: field.text({ label: "Section label", default: "Workflow" }),
  title: field.text({
    label: "Section title",
    default: "Catalog, canvas, then production",
  }),
  description: field.text({
    label: "Section description",
    default:
      "Define your React components once. The same JSON renders the public page and opens in the editor when someone is allowed to change it.",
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
      <Kw>import</Kw> {"{ defineBlock, defineCatalog }"} <Kw>from</Kw>{" "}
      <Str>"@qubix-editor/editor/runtime"</Str>;{"\n"}
      <Kw>import</Kw> {"{ field }"} <Kw>from</Kw> <Str>"@qubix-editor/editor/schema"</Str>;{"\n"}
      <Kw>import</Kw> {"{ HeroSection }"} <Kw>from</Kw> <Str>"./sections/Hero"</Str>;{"\n\n"}
      <Kw>const</Kw> hero = <Fn>defineBlock</Fn>({"{"}
      {"\n  "}type: <Str>"hero"</Str>, name: <Str>"Hero"</Str>,{"\n  "}
      component: HeroSection,
      {"\n  "}
      props: {"{"}
      {"\n    "}
      title: <Fn>field.text</Fn>({"{ label: "}
      <Str>"Title"</Str>
      {", default: "}
      <Str>"Hello"</Str>
      {" }"}),
      {"\n  }"},{"\n}"});{"\n\n"}
      <Kw>export const</Kw> catalog = <Fn>defineCatalog</Fn>([hero]);
    </CodeBlock>
  );
}

function PageExample({ filename, code }: { filename: string; code: string }) {
  return (
    <CodeBlock filename={filename} size="showcase" copyText={`${setup}\n\n${code}`}>
      <Kw>import</Kw> {"{ createQubix }"} <Kw>from</Kw> <Str>"@qubix-editor/editor/runtime"</Str>;
      {"\n"}
      <Kw>import</Kw> {"{ catalog }"} <Kw>from</Kw> <Str>"./catalog"</Str>;{"\n\n"}
      <Kw>const</Kw> qubix = <Fn>createQubix</Fn>({"{ catalog }"});{"\n\n"}
      {code}
    </CodeBlock>
  );
}

function EditorPanel() {
  return <PageExample filename="editable.tsx" code={editablePage} />;
}

function RuntimePanel() {
  return <PageExample filename="site.tsx" code={publishedPage} />;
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
      className={`reveal-on-scroll section-pad bg-site-canvas ${className ?? ""}`}
    >
      <Container>
        <div className="feature-split">
          <div>
            <SectionHeading label={label} title={title} description={description} />

            <ul className="check-list" role="tablist" aria-label="Workflow steps">
              {steps.map((item, index) => {
                const isActive = index === safeIndex;
                return (
                  <li key={`${item.step}-${index}`}>
                    <Check aria-hidden />
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls="workflow-panel"
                      id={`workflow-tab-${index}`}
                      onClick={() => setActiveIndex(index)}
                      className={`text-left ${isActive ? "text-site-ink" : "hover:text-site-ink"}`}
                    >
                      <strong
                        data-editable-text={buildListEditableTextPath("steps", "title", index)}
                      >
                        {item.title}
                      </strong>
                      {" — "}
                      <span data-editable-text={buildListEditableTextPath("steps", "body", index)}>
                        {item.body}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {activeStepId === "02" ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button href="#/" size="sm">
                  Edit this page
                </Button>
                <p className="text-sm text-site-muted">
                  The editor on this page is live, not a screenshot.
                </p>
              </div>
            ) : null}
          </div>

          <div
            id="workflow-panel"
            role="tabpanel"
            aria-labelledby={`workflow-tab-${safeIndex}`}
            className="tab-panel-enter"
            key={activeStepId}
          >
            <WorkflowPanel step={activeStepId} />
          </div>
        </div>
      </Container>
    </section>
  );
}
