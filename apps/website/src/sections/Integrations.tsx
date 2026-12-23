/* eslint-disable react-refresh/only-export-components */

import { Check, Plus, Search } from "lucide-react";
import { useState } from "react";

import { getQubixRootProps, buildListEditableTextPath } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import {
  createSchemaFromFields,
  field,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";

import { Cm, CodeBlock, Fn, Kw, Str } from "../components/CodeBlock";
import { Container } from "../components/Container";
import { SectionHeading } from "../components/SectionHeading";
import { useInView } from "../hooks/useInView";

const defaultPackages = [
  {
    name: "react",
    version: "19.0.0",
    size: "163 KB",
    description: "React is a JavaScript library for building user interfaces.",
  },
  {
    name: "vue",
    version: "3.5.13",
    size: "2.4 MB",
    description: "The progressive JavaScript framework for building UI on the web.",
  },
  {
    name: "lodash",
    version: "4.17.21",
    size: "1.4 MB",
    description: "Lodash modular utilities.",
  },
  {
    name: "axios",
    version: "1.7.9",
    size: "2.0 MB",
    description: "Promise based HTTP client for the browser and node.js.",
  },
  {
    name: "zod",
    version: "3.24.1",
    size: "3.1 MB",
    description: "TypeScript-first schema validation with static type inference.",
  },
  {
    name: "typescript",
    version: "5.7.3",
    size: "22.7 MB",
    description: "TypeScript is a language for application scale JavaScript development.",
  },
  {
    name: "tailwindcss",
    version: "4.0.0",
    size: "6.8 MB",
    description: "A utility-first CSS framework for rapid UI development.",
  },
  {
    name: "vite",
    version: "6.0.7",
    size: "3.2 MB",
    description: "Native-ESM powered web dev build tool.",
  },
] as const;

const optionsCode = `{
  catalog,
  loadEditorOptions: async () => {
    const { npmSearchAdapter } = await import("./npmSearchAdapter");
    return { listSearchAdapters: [npmSearchAdapter] };
  },
}`;
const pickerExample = '// field.list({ searchPicker: { adapterKey: "npm" } })';
const integrationsCopyText = `import { createQubix } from "@qubix-editor/editor/runtime";
import { catalog } from "./catalog";

const qubix = createQubix(${optionsCode});

${pickerExample}`;

const npmSearchAdapterCopyText = `import type { ListSearchAdapter } from "@qubix-editor/editor/editor";

const NPM_SEARCH_URL = "https://registry.npmjs.org/-/v1/search";

type NpmPackageItem = {
  name: string;
  version: string;
  size: string;
  description: string;
};

type NpmSearchResult = {
  name: string;
  version: string;
  description: string;
  unpackedSize?: number;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return \`\${bytes} B\`;
  if (bytes < 1024 * 1024) return \`\${(bytes / 1024).toFixed(1)} KB\`;
  return \`\${(bytes / (1024 * 1024)).toFixed(1)} MB\`;
}

export const npmSearchAdapter: ListSearchAdapter<NpmPackageItem, NpmSearchResult> = {
  key: "npm",
  hint: "Searches the public npm registry",
  search: async ({ query, signal }) => {
    const response = await fetch(
      \`\${NPM_SEARCH_URL}?text=\${encodeURIComponent(query)}&size=12\`,
      { signal },
    );
    const data = await response.json();
    return data.objects?.map(({ package: pkg }) => ({
      name: pkg.name,
      version: pkg.version,
      description: pkg.description ?? "",
    })) ?? [];
  },
  mapResultToListItem: (result) => ({
    name: result.name,
    version: result.version,
    size: result.unpackedSize != null ? formatBytes(result.unpackedSize) : "—",
    description: result.description,
  }),
  getResultTitle: (item) => item.name,
  getResultSubtitle: (result) =>
    \`\${result.version} · \${
      result.unpackedSize != null ? formatBytes(result.unpackedSize) : "Size unknown"
    }\`,
  getListItemId: (item) => item.name,
};`;

const INTEGRATIONS_TABS = [
  { id: "editor", label: "LandingPage.tsx" },
  { id: "adapter", label: "npmSearchAdapter.ts" },
] as const;

type IntegrationsTabId = (typeof INTEGRATIONS_TABS)[number]["id"];

const packageItemSchema = createSchemaFromFields({
  name: field.text({ label: "Package", default: "react" }),
  version: field.text({ label: "Version", default: "19.0.0" }),
  size: field.text({ label: "Unpacked size", default: "163 KB" }),
  description: field.text({
    label: "Description",
    default: "React is a JavaScript library for building user interfaces.",
  }),
});

export const integrationsSectionCatalogProps = {
  label: field.text({ label: "Section label", default: "Integrations" }),
  title: field.text({
    label: "Section title",
    default: "Search an API from a list field",
  }),
  description: field.text({
    label: "Section description",
    default:
      "Register a listSearchAdapter with the editor, point a searchPicker at its key, and map each result onto a list item.",
  }),
  packages: field.list({
    label: "npm packages",
    itemSchema: packageItemSchema,
    getOptionLabel: (item) => String((item as { name?: string }).name ?? "Package"),
    getOptionSubtitle: (item) => String((item as { size?: string }).size ?? ""),
    searchPicker: {
      adapterKey: "npm",
      title: "Search npm",
      searchPlaceholder: "react, lodash, zod…",
      keepOpenOnAdd: true,
    },
    default: [...defaultPackages],
  }),
} as const;

export type IntegrationsSectionProps = InferPropsFromFieldDefinitions<
  typeof integrationsSectionCatalogProps
>;

type IntegrationsSectionComponentProps = IntegrationsSectionProps & {
  layout?: DeviceLayout;
  className?: string;
};

function EditorDemoPanel() {
  return (
    <CodeBlock filename="LandingPage.tsx" size="showcase" copyText={integrationsCopyText}>
      <Kw>import</Kw> {"{ createQubix }"} <Kw>from</Kw> <Str>"@qubix-editor/editor/runtime"</Str>;
      {"\n"}
      <Kw>import</Kw> {"{ catalog }"} <Kw>from</Kw> <Str>"./catalog"</Str>;{"\n\n"}
      <Kw>const</Kw> qubix = <Fn>createQubix</Fn>({optionsCode});{"\n\n"}
      <Cm>{pickerExample}</Cm>
    </CodeBlock>
  );
}

function NpmSearchAdapterPanel() {
  return (
    <CodeBlock filename="npmSearchAdapter.ts" size="showcase" copyText={npmSearchAdapterCopyText}>
      <Kw>import type</Kw> {"{ ListSearchAdapter }"} <Kw>from</Kw>{" "}
      <Str>"@qubix-editor/editor/editor"</Str>;{"\n\n"}
      <Kw>const</Kw> NPM_SEARCH_URL = <Str>"https://registry.npmjs.org/-/v1/search"</Str>;{"\n\n"}
      <Kw>type</Kw> NpmPackageItem ={" "}
      {"{\n  name: string;\n  version: string;\n  size: string;\n  description: string;\n}"}
      {"\n\n"}
      <Kw>type</Kw> NpmSearchResult ={" "}
      {
        "{\n  name: string;\n  version: string;\n  description: string;\n  unpackedSize?: number;\n}"
      }
      {"\n\n"}
      <Kw>function</Kw> <Fn>formatBytes</Fn>(bytes: number): string {"{"}
      {"\n  "}
      <Kw>if</Kw> (bytes {"<"} 1024) <Kw>return</Kw> <Str>`${"${bytes} B"}`</Str>;{"\n  "}
      <Kw>if</Kw> (bytes {"<"} 1024 * 1024) <Kw>return</Kw>{" "}
      <Str>`${"${(bytes / 1024).toFixed(1)} KB"}`</Str>;{"\n  "}
      <Kw>return</Kw> <Str>`${"${(bytes / (1024 * 1024)).toFixed(1)} MB"}`</Str>;{"\n}"}
      {"\n\n"}
      <Kw>export const</Kw> npmSearchAdapter: ListSearchAdapter{"<"}
      NpmPackageItem, NpmSearchResult{">"} = {"{"}
      {"\n  "}
      key: <Str>"npm"</Str>,{"\n  "}
      hint: <Str>"Searches the public npm registry"</Str>,{"\n  "}
      search: <Kw>async</Kw> (query, signal) {"=> {"}
      {"\n    "}
      <Kw>const</Kw> response = <Kw>await</Kw> <Fn>fetch</Fn>({"\n      "}
      <Str>`${"${NPM_SEARCH_URL}?text=${encodeURIComponent(query)}&size=12"}`</Str>,
      {"\n      { signal },\n    );"}
      {"\n    "}
      <Kw>const</Kw> data = <Kw>await</Kw> response.json();{"\n    "}
      <Kw>return</Kw> data.objects?.map({"({ package: pkg })"} {"=> ({"}
      {
        "\n      name: pkg.name,\n      version: pkg.version,\n      description: pkg.description ?? "
      }
      <Str>""</Str>
      {",\n    })) ?? [];"}
      {"\n  }"},{"\n  "}
      mapResultToListItem: (result) {"=> ({"}
      {
        "\n    name: result.name,\n    version: result.version,\n    size: result.unpackedSize != null ? "
      }
      <Fn>formatBytes</Fn>
      (result.unpackedSize) : <Str>"—"</Str>,{"\n    description: result.description,\n  }),"}
      {"\n  "}
      getResultTitle: (item) {"=> item.name"},{"\n  "}
      getResultSubtitle: (result) {"=>\n    "}
      <Str>
        `$
        {
          '${result.version} · ${result.unpackedSize != null ? formatBytes(result.unpackedSize) : "Size unknown"}'
        }
        `
      </Str>
      ,{"\n  "}
      getListItemId: (item) {"=> item.name"},{"\n}"}
    </CodeBlock>
  );
}

function IntegrationsCodePanel({ tab }: { tab: IntegrationsTabId }) {
  switch (tab) {
    case "editor":
      return <EditorDemoPanel />;
    case "adapter":
      return <NpmSearchAdapterPanel />;
    default:
      return null;
  }
}

export function IntegrationsSection({
  label,
  title,
  description,
  packages,
  layout,
  className,
}: IntegrationsSectionComponentProps) {
  const { ref, isVisible } = useInView<HTMLElement>();
  const rootProps = getQubixRootProps(layout, { type: "docIntegrationsSection" });
  const [activeTab, setActiveTab] = useState<IntegrationsTabId>("editor");

  return (
    <section
      {...rootProps}
      ref={ref}
      data-visible={isVisible}
      id="integrations"
      className={`reveal-on-scroll section-pad bg-site-canvas ${className ?? ""}`}
    >
      <Container>
        <div className="feature-split feature-split-rev">
          <div>
            <SectionHeading label={label} title={title} description={description} />
            <ul className="check-list">
              <li>
                <Check aria-hidden />
                <span>
                  <strong>The adapter stays in your app.</strong> The editor calls it by key when a
                  list field opens search.
                </span>
              </li>
              <li>
                <Check aria-hidden />
                <span>
                  Open Packages on this page and search for{" "}
                  <span className="font-mono text-site-ink">react</span> or{" "}
                  <span className="font-mono text-site-ink">lodash</span>.
                </span>
              </li>
            </ul>

            <div className="mt-8">
              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Integration code files"
              >
                {INTEGRATIONS_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`integrations-panel-${tab.id}`}
                      id={`integrations-tab-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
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
                id={`integrations-panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`integrations-tab-${activeTab}`}
                className="tab-panel-enter mt-6"
                key={activeTab}
              >
                <IntegrationsCodePanel tab={activeTab} />
              </div>
            </div>
          </div>

          <div className="product-window">
            <div className="npm-window-pad border-b border-site-line bg-site-surface-muted/80 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium text-site-ink">Search npm</p>
                  <p className="mt-0.5 font-mono text-[11px] text-site-muted">
                    field.list · searchPicker
                  </p>
                </div>
                <p className="font-mono text-[11px] tabular-nums text-site-muted">
                  {packages.length} results
                </p>
              </div>

              <div className="mt-3 flex items-center gap-2.5 rounded-[10px] border border-site-line bg-site-surface px-3 py-2.5">
                <Search className="size-3.5 shrink-0 text-site-muted" aria-hidden />
                <span className="flex-1 font-mono text-xs text-site-ink">react</span>
                <span className="rounded-full border border-site-line bg-site-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-site-muted">
                  npm
                </span>
              </div>
            </div>

            <ul className="divide-y divide-site-line" role="list">
              {packages.map((pkg, index) => {
                const initial = pkg.name.trim().charAt(0).toUpperCase() || "?";
                const isSelected = index === 0;

                return (
                  <li
                    key={index}
                    className={`npm-window-pad group relative py-3.5 transition-colors ${
                      isSelected ? "bg-site-brand-soft/60" : "hover:bg-site-surface-muted/80"
                    }`}
                  >
                    {isSelected ? (
                      <span
                        className="absolute inset-y-2 left-0 w-0.5 bg-site-accent"
                        aria-hidden
                      />
                    ) : null}

                    <div className="flex items-center gap-3">
                      <div
                        className={`flex size-9 shrink-0 items-center justify-center rounded-[8px] font-mono text-xs font-bold ${
                          isSelected
                            ? "bg-site-accent text-site-accent-foreground"
                            : "border border-site-line bg-site-surface-muted text-site-ink group-hover:border-site-accent-border group-hover:bg-site-brand-soft"
                        }`}
                        aria-hidden
                      >
                        {initial}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <p
                            className="truncate font-mono text-sm font-semibold text-site-ink"
                            data-editable-text={buildListEditableTextPath(
                              "packages",
                              "name",
                              index,
                            )}
                          >
                            {pkg.name}
                          </p>
                          <p className="font-mono text-[11px] tabular-nums text-site-muted">
                            v
                            <span
                              data-editable-text={buildListEditableTextPath(
                                "packages",
                                "version",
                                index,
                              )}
                            >
                              {pkg.version}
                            </span>
                          </p>
                          <span className="text-site-line" aria-hidden>
                            ·
                          </span>
                          <p
                            className="font-mono text-[11px] tabular-nums text-site-muted"
                            data-editable-text={buildListEditableTextPath(
                              "packages",
                              "size",
                              index,
                            )}
                          >
                            {pkg.size}
                          </p>
                        </div>
                        <p
                          className="mt-0.5 line-clamp-1 text-sm leading-5 text-site-muted"
                          data-editable-text={buildListEditableTextPath(
                            "packages",
                            "description",
                            index,
                          )}
                        >
                          {pkg.description}
                        </p>
                      </div>

                      <span
                        className={`inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] border transition-colors ${
                          isSelected
                            ? "border-site-accent-border bg-site-surface text-site-accent"
                            : "border-site-line bg-site-surface text-site-muted opacity-0 group-hover:opacity-100"
                        }`}
                        aria-hidden
                      >
                        <Plus className="size-3.5" strokeWidth={2.25} />
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
