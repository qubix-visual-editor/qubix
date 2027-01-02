import react from "@vitejs/plugin-react";
import { defineConfig } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";

const SITE_URL = "https://docs.qubix-editor.dev";
const SITE_TITLE = "Qubix";
const SITE_DESCRIPTION =
  "Render and edit JSON pages with React, Vue, Angular or Svelte. SSR for readers and browser editing for authors.";
const OG_IMAGE = `${SITE_URL}/og.png`;

function getCanonicalPath(relativePath: string): string {
  if (relativePath === "overview/introduction.md") return "/";

  const path = relativePath.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "");

  return path ? `/${path.replace(/^\//, "")}` : "/";
}

const unifiedSidebar = [
  {
    text: "Getting started",
    collapsed: false,
    items: [
      { text: "Introduction", link: "/" },
      { text: "Quick start", link: "/overview/getting-started" },
      { text: "Frameworks & SSR", link: "/guides/frameworks" },
      { text: "Learning path", link: "/overview/learning-path" },
    ],
  },
  {
    text: "Installation",
    collapsed: false,
    items: [
      { text: "Packages & dependencies", link: "/installation/packages" },
      { text: "Vite & React", link: "/installation/vite-react-setup" },
      { text: "Editor CSS", link: "/installation/editor-css" },
    ],
  },
  {
    text: "Core concepts",
    collapsed: false,
    items: [
      { text: "Architecture", link: "/overview/architecture" },
      { text: "Catalog & custom blocks", link: "/guides/catalog" },
      { text: "Field schema", link: "/guides/field-schema" },
      { text: "Page config JSON", link: "/guides/page-config" },
      { text: "Page variables", link: "/guides/variables" },
      { text: "Validation & typing", link: "/guides/validation" },
    ],
  },
  {
    text: "Collaboration",
    collapsed: false,
    items: [
      { text: "Enable collaboration", link: "/guides/collaboration" },
      { text: "Voice chat", link: "/guides/collaboration#voice-chat" },
      { text: "Edit through MCP", link: "/guides/mcp" },
      { text: "Realtime client", link: "/api/realtime-client" },
    ],
  },
  {
    text: "Self-hosted server",
    collapsed: false,
    items: [
      { text: "Install and connect", link: "/self-hosted/setup" },
      { text: "Configuration", link: "/self-hosted/configuration" },
      { text: "Admin API", link: "/self-hosted/admin-api" },
    ],
  },
  {
    text: "Runtimes",
    collapsed: true,
    items: [
      { text: "Editor runtime", link: "/guides/editor-runtime" },
      { text: "Page runtime", link: "/guides/page-runtime" },
      { text: "Server-side automation", link: "/guides/server-automation" },
    ],
  },
  {
    text: "Components",
    collapsed: true,
    items: [
      { text: "Built-in components", link: "/guides/built-in-components" },
      { text: "Slots & composition", link: "/guides/slots" },
      { text: "Modals & modal links", link: "/guides/modals" },
    ],
  },
  {
    text: "Styling & editing",
    collapsed: true,
    items: [
      { text: "Editor styles", link: "/guides/editor-styles" },
      { text: "Responsive styling", link: "/guides/responsive-styling" },
      { text: "Inline text editing", link: "/guides/inline-editing" },
    ],
  },
  {
    text: "Integrations",
    collapsed: true,
    items: [
      { text: "Locales", link: "/guides/locales" },
      { text: "List search adapters", link: "/guides/list-search-adapters" },
      { text: "Provider data & context", link: "/guides/provider-data" },
      { text: "qubix create block", link: "/cli/create-block" },
    ],
  },
  {
    text: "API reference",
    collapsed: true,
    items: [
      { text: "core", link: "/api/core" },
      { text: "editor", link: "/api/editor" },
      { text: "catalog", link: "/api/catalog" },
      { text: "runtime", link: "/api/runtime" },
      { text: "schema", link: "/api/schema" },
      { text: "validation", link: "/api/validation" },
      { text: "integration", link: "/api/integration" },
      { text: "locale", link: "/api/locale" },
      { text: "CSS & SCSS assets", link: "/api/assets" },
    ],
  },
  {
    text: "Examples",
    collapsed: true,
    items: [
      { text: "Sandbox walkthrough", link: "/examples/sandbox" },
      { text: "Website demo walkthrough", link: "/examples/website-demo" },
      { text: "Recipes", link: "/examples/recipes" },
    ],
  },
];

export default withMermaid(
  defineConfig({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    lang: "en-US",
    appearance: false,
    srcExclude: ["README.md", "snippets/**/*.md"],
    vite: {
      plugins: [react()],
      optimizeDeps: {
        include: ["react", "react-dom", "@xyflow/react", "@dagrejs/dagre"],
      },
      ssr: {
        noExternal: ["@xyflow/react", "@dagrejs/dagre"],
      },
    },
    sitemap: {
      hostname: SITE_URL,
      transformItems: (items) =>
        items.filter((item) => !item.url.includes("overview/introduction")),
    },
    transformHead({ pageData }) {
      const canonicalUrl = `${SITE_URL}${getCanonicalPath(pageData.relativePath)}`;

      return [
        ["link", { rel: "canonical", href: canonicalUrl }],
        ["meta", { property: "og:url", content: canonicalUrl }],
      ];
    },
    head: [
      ["link", { rel: "describedby", href: "/llms.txt" }],
      ["link", { rel: "icon", href: "/logo.svg" }],
      ["meta", { name: "theme-color", content: "#FFFFFF" }],
      ["meta", { property: "og:site_name", content: SITE_TITLE }],
      ["meta", { property: "og:type", content: "website" }],
      ["meta", { property: "og:title", content: SITE_TITLE }],
      ["meta", { property: "og:description", content: SITE_DESCRIPTION }],
      ["meta", { property: "og:image", content: OG_IMAGE }],
      ["meta", { name: "twitter:card", content: "summary_large_image" }],
      ["meta", { name: "twitter:title", content: SITE_TITLE }],
      ["meta", { name: "twitter:description", content: SITE_DESCRIPTION }],
      ["meta", { name: "twitter:image", content: OG_IMAGE }],
    ],
    themeConfig: {
      logo: "/logo.svg",
      nav: [
        {
          text: "Docs",
          link: "/",
          activeMatch: "^/$|/overview/|/installation/|/guides/|/cli/",
        },
        { text: "Self-hosted", link: "/self-hosted/setup", activeMatch: "/self-hosted/" },
        { text: "MCP", link: "/guides/mcp", activeMatch: "/guides/mcp" },
        { text: "API", link: "/api/editor", activeMatch: "/api/" },
        { text: "Examples", link: "/examples/sandbox", activeMatch: "/examples/" },
      ],
      outlineTitle: "On this page",
      sidebar: unifiedSidebar,
      outline: [2, 3],
      docFooter: { prev: "Previous", next: "Next" },
      socialLinks: [{ icon: "github", link: "https://github.com/qubix-visual-editor/qubix" }],
      search: { provider: "local" },
      footer: {
        message: "Released under the Elastic License 2.0 (ELv2).",
        copyright: "Copyright © 2026 Dmitry Shelomanov",
      },
    },
  }),
);
