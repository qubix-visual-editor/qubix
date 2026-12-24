import react from "@vitejs/plugin-react";
import { defineConfig } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";

const SITE_URL = "https://docs.qubix-editor.dev";
const SITE_TITLE = "Qubix";
const SITE_DESCRIPTION = "Embed a visual page editor in your React app";
const OG_IMAGE = `${SITE_URL}/og.png`;

function getCanonicalPath(relativePath: string): string {
  const path = relativePath.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "");
  return path ? `/${path.replace(/^\//, "")}` : "/";
}

const unifiedSidebar = [
  {
    text: "Overview",
    items: [
      { text: "Introduction", link: "/overview/introduction" },
      { text: "Learning path", link: "/overview/learning-path" },
      { text: "Getting Started", link: "/overview/getting-started" },
      { text: "Architecture", link: "/overview/architecture" },
    ],
  },
  {
    text: "Installation",
    items: [
      { text: "Packages & peer dependencies", link: "/installation/packages" },
      { text: "Vite / React setup", link: "/installation/vite-react-setup" },
      { text: "Editor CSS", link: "/installation/editor-css" },
    ],
  },
  {
    text: "Guides",
    collapsed: false,
    items: [
      {
        text: "Core concepts",
        items: [
          { text: "Catalog & custom blocks", link: "/guides/catalog" },
          { text: "Field schema (field.*)", link: "/guides/field-schema" },
          { text: "Page config JSON", link: "/guides/page-config" },
          { text: "Validation & typing", link: "/guides/validation" },
        ],
      },
      {
        text: "Runtimes",
        items: [
          { text: "Editor runtime", link: "/guides/editor-runtime" },
          { text: "Page runtime", link: "/guides/page-runtime" },
        ],
      },
      {
        text: "Components & composition",
        items: [
          { text: "Built-in components", link: "/guides/built-in-components" },
          { text: "Slots & composition", link: "/guides/slots" },
          { text: "Modals & modal links", link: "/guides/modals" },
        ],
      },
      {
        text: "Styling",
        items: [
          { text: "Editor styles", link: "/guides/editor-styles" },
          { text: "Responsive styling", link: "/guides/responsive-styling" },
          { text: "Inline text editing", link: "/guides/inline-editing" },
        ],
      },
      {
        text: "Advanced",
        items: [
          { text: "Locales", link: "/guides/locales" },
          { text: "List search adapters", link: "/guides/list-search-adapters" },
          { text: "Provider data & context", link: "/guides/provider-data" },
        ],
      },
    ],
  },
  {
    text: "CLI",
    items: [{ text: "qubix create block", link: "/cli/create-block" }],
  },
  {
    text: "API Reference",
    items: [
      { text: "@qubix-editor/editor/editor", link: "/api/editor" },
      { text: "@qubix-editor/editor/catalog", link: "/api/catalog" },
      { text: "@qubix-editor/editor/runtime", link: "/api/runtime" },
      { text: "@qubix-editor/editor/schema", link: "/api/schema" },
      { text: "@qubix-editor/editor/validation", link: "/api/validation" },
      { text: "@qubix-editor/editor/integration", link: "/api/integration" },
      { text: "@qubix-editor/locale", link: "/api/locale" },
      { text: "CSS & SCSS assets", link: "/api/assets" },
    ],
  },
  {
    text: "Examples",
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
    appearance: true,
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
    },
    transformHead({ pageData }) {
      const canonicalUrl = `${SITE_URL}${getCanonicalPath(pageData.relativePath)}`;
      return [
        ["link", { rel: "canonical", href: canonicalUrl }],
        ["meta", { property: "og:url", content: canonicalUrl }],
      ];
    },
    head: [
      ["link", { rel: "icon", href: "/logo.svg" }],
      ["link", { rel: "preconnect", href: "https://fonts.googleapis.com" }],
      ["link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" }],
      [
        "link",
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Public+Sans:wght@400;500;600;700&display=swap",
        },
      ],
      ["meta", { name: "theme-color", content: "#498400" }],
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
          link: "/overview/introduction",
          activeMatch: "/overview/|/installation/|/guides/|/cli/",
        },
        { text: "API", link: "/api/editor", activeMatch: "/api/" },
        { text: "Examples", link: "/examples/sandbox", activeMatch: "/examples/" },
      ],
      outlineTitle: "On this page",
      sidebar: {
        "/overview/": unifiedSidebar,
        "/installation/": unifiedSidebar,
        "/guides/": unifiedSidebar,
        "/cli/": unifiedSidebar,
        "/api/": unifiedSidebar,
        "/examples/": unifiedSidebar,
      },
      outline: [2, 4],
      docFooter: { prev: "Previous", next: "Next" },
      socialLinks: [{ icon: "github", link: "https://github.com/dmitryshelomanov/qubix-editor" }],
      search: { provider: "local" },
      footer: {
        message: "Released under the MIT License.",
        copyright: "Copyright © 2026 Dmitry Shelomanov",
      },
    },
  }),
);
