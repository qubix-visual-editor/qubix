---
title: Server-side automation
description: Update Qubix page JSON on the server with createEditorCore. Refresh news, generate pages, bulk-edit blocks, and sync CMS webhooks without React.
---

# Server-side automation

Qubix stores every page as JSON. Authors edit that document visually in the browser. The same document can be updated on the server with `createEditorCore` from `@qubix-editor/editor/core`. The core needs no React, DOM, or editor CSS.

Use this path for cron jobs, webhooks, CMS publish hooks, bulk edits, and generated landings. Authors can still open the resulting JSON in the visual editor.

## Shared setup

Keep a data-only catalog in a module that imports no React components. Both Core and the browser editor use the same `defineBlock` definitions. Attach components with `withCatalogComponents` only in the React app. See [Catalog & custom blocks](/guides/catalog#split-catalog-for-server-core) and [@qubix-editor/editor/core](/api/core).

```ts
// pageCatalog.ts
import { defineBlock, defineCatalog } from "@qubix-editor/editor/catalog";
import { createSchemaFromFields, field } from "@qubix-editor/editor/schema";

const newsItem = createSchemaFromFields({
  title: field.text({ label: "Title", default: "" }),
  href: field.text({ label: "URL", default: "#" }),
});

const featureItem = createSchemaFromFields({
  title: field.text({ label: "Title", default: "" }),
  description: field.textarea({ label: "Description", default: "" }),
});

export const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    props: {
      title: field.text({ label: "Title", default: "Welcome" }),
      subtitle: field.text({ label: "Subtitle", default: "" }),
    },
  }),
  defineBlock({
    type: "latestNews",
    name: "Latest news",
    props: {
      items: field.list({
        label: "Items",
        itemSchema: newsItem,
        default: [],
      }),
    },
  }),
  defineBlock({
    type: "features",
    name: "Features",
    props: {
      items: field.list({
        label: "Items",
        itemSchema: featureItem,
        default: [],
      }),
    },
  }),
  defineBlock({
    type: "cta",
    name: "CTA",
    props: {
      label: field.text({ label: "Label", default: "Get started" }),
      href: field.text({ label: "URL", default: "#" }),
    },
  }),
  defineBlock({
    type: "footer",
    name: "Footer",
    props: {
      year: field.number({ label: "Year", default: 2026, responsive: false }),
      legalHref: field.text({ label: "Legal URL", default: "/legal" }),
    },
  }),
]);
```

Core can also accept the low-level item shape `{ type, schema, defaultProps }` when you already have Zod schemas. `defineBlock` is the usual way to build that catalog.

A typical job:

1. Load stored JSON for the page.
2. Create a core instance with the data catalog and that config.
3. Run commands. Successful `update` / `patch` / `setConfig` return `true`. `insert` returns the new block. Failures return `{ error: { code, message } }` and leave the document unchanged.
4. Persist `editor.getConfig()`.
5. Call `editor.dispose()`.

`insert` generates block ids. Give automation targets a stable id in saved JSON, for example `"latest-news"`:

```json
{
  "id": "latest-news",
  "type": "latestNews",
  "props": { "items": [] },
  "layout": {}
}
```

The public core API has no tree finder. Scan `blocks` and nested `children` in host code (`pageTree.ts`):

```ts
import type { QubixNode } from "@qubix-editor/editor/validation";

export function findBlocksByType(blocks: QubixNode[], type: string): QubixNode[] {
  const matches: QubixNode[] = [];

  for (const block of blocks) {
    if (block.type === type) matches.push(block);
    if (block.children?.length) {
      matches.push(...findBlocksByType(block.children, type));
    }
  }

  return matches;
}
```

`insert(type, props, { after, modalId })` appends to the page, a modal, or the sibling list of `after`. To add a nested child, pass `{ after: childId }` of an existing child in that slot. Assembled trees can also go through `validateConfig` and `setConfig`.

Import `/core`, `/catalog` and `/schema` on the server. Keep React imports in a separate module. See [the split catalog path](/guides/catalog#split-catalog-for-server-core).

## Refresh news on a schedule

Run this from cron, a queue worker, or after a news item is published. The job loads `home`, replaces the news list, and saves only when `update` succeeds.

```ts
import { createEditorCore } from "@qubix-editor/editor/core";

import { catalog } from "./pageCatalog";

export async function refreshLatestNews() {
  const page = await db.pages.findById("home");
  const editor = createEditorCore({ catalog, config: page.config });

  try {
    const result = editor.update("latest-news", {
      items: await fetchLatestNews(),
    });

    if (result === true) {
      await db.pages.update("home", editor.getConfig());
      return;
    }

    throw new Error(result.error.message);
  } finally {
    editor.dispose();
  }
}
```

`fetchLatestNews` returns `{ title, href }[]` that match the `latestNews` schema. Invalid items fail validation and the stored page stays as it was.

## Generate a page from AI output

Ask the model for page JSON that uses your catalog types. Validate the candidate before it is stored. Construction throws on invalid input, so start from an empty valid document, then `validateConfig` and `setConfig`.

```ts
import { createEditorCore } from "@qubix-editor/editor/core";

import { catalog } from "./pageCatalog";

export async function generatePageFromBrief(brief: string) {
  const candidate = JSON.parse(await completePageJson(brief));
  const editor = createEditorCore({ catalog, config: { blocks: [] } });

  try {
    const parsed = editor.validateConfig(candidate);

    if (!parsed.success) {
      console.error(parsed.error);
      return parsed;
    }

    const applied = editor.setConfig(parsed.data);
    if (applied !== true) {
      throw new Error(applied.error.message);
    }

    await db.pages.create({
      id: "generated",
      config: editor.getConfig(),
    });

    return parsed;
  } finally {
    editor.dispose();
  }
}
```

Unknown block types, missing required props, and schema mismatches fail `validateConfig`. Log the Zod issues, retry generation, or return the error to the operator. Persist `parsed.data` only after a successful parse.

## Bulk-update a block across many pages

Loop stored pages, open one core per page, patch every matching block, and collect per-page errors. Dispose each instance before moving on.

```ts
import { createEditorCore } from "@qubix-editor/editor/core";

import { catalog } from "./pageCatalog";
import { findBlocksByType } from "./pageTree";

export async function bumpFooterYear(year: number) {
  const pages = await db.pages.list();
  const failures: { id: string; message: string }[] = [];

  for (const page of pages) {
    const editor = createEditorCore({ catalog, config: page.config });

    try {
      const config = editor.getConfig();
      const footers = [
        ...findBlocksByType(config.blocks, "footer"),
        ...Object.values(config.modals).flatMap((modal) =>
          findBlocksByType(modal.blocks, "footer"),
        ),
      ];

      if (!footers.length) continue;

      const result = editor.batch(() => {
        for (const footer of footers) {
          editor.update(footer.id, { year });
        }
      });

      if (result === true) {
        await db.pages.update(page.id, editor.getConfig());
      } else if (result.error.code !== "unchanged") {
        failures.push({ id: page.id, message: result.error.message });
      }
    } catch (error) {
      failures.push({
        id: page.id,
        message: error instanceof Error ? error.message : "Update failed",
      });
    } finally {
      editor.dispose();
    }
  }

  return failures;
}
```

The same loop works for a legal link, a shared CTA, or any other catalog prop. Pages with no matching block stay unchanged. Each page is validated and saved as a unit. Invalid initial JSON throws during construction before the batch starts.

## Sync a CMS publish webhook

Verify the webhook in the host, map CMS fields onto catalog props, then `update` or `insert`. Qubix still stores nothing: save draft or published JSON through your existing persistence.

```ts
import { createEditorCore } from "@qubix-editor/editor/core";

import { catalog } from "./pageCatalog";

export async function onCmsPublish(request: Request) {
  const event = await verifyCmsWebhook(request);
  const page = await db.pages.findById(event.pageId);
  const editor = createEditorCore({ catalog, config: page.config });

  try {
    const hero = editor.update("home-hero", {
      title: event.fields.title,
      subtitle: event.fields.summary,
    });

    if (hero !== true) {
      return Response.json({ error: hero.error }, { status: 422 });
    }

    if (event.fields.ctaLabel) {
      const cta = editor.insert(
        "cta",
        { label: event.fields.ctaLabel, href: event.fields.ctaHref },
        { after: "home-hero" },
      );

      if ("error" in cta) {
        return Response.json({ error: cta.error }, { status: 422 });
      }
    }

    await db.pages.update(event.pageId, editor.getConfig());
    return Response.json({ ok: true });
  } finally {
    editor.dispose();
  }
}
```

Keep the hero id stable (`"home-hero"`) the same way as the news block. The host owns signature checks, auth, and whether the write goes to draft or published storage.

## Generate landings from templates

Start from `{ blocks: [] }`, insert section types with campaign props, and save a new page. The generated JSON uses the same catalog as the visual editor, so an author can open it later.

```ts
import { createEditorCore } from "@qubix-editor/editor/core";

import { catalog } from "./pageCatalog";

type Campaign = {
  slug: string;
  title: string;
  subtitle: string;
  features: { title: string; description: string }[];
  ctaLabel: string;
  ctaHref: string;
};

export async function createLanding(campaign: Campaign) {
  const editor = createEditorCore({ catalog, config: { blocks: [] } });

  try {
    const hero = editor.insert("hero", {
      title: campaign.title,
      subtitle: campaign.subtitle,
    });
    if ("error" in hero) throw new Error(hero.error.message);

    const features = editor.insert("features", { items: campaign.features });
    if ("error" in features) throw new Error(features.error.message);

    const cta = editor.insert("cta", {
      label: campaign.ctaLabel,
      href: campaign.ctaHref,
    });
    if ("error" in cta) throw new Error(cta.error.message);

    const footer = editor.insert("footer", {
      year: new Date().getFullYear(),
      legalHref: "/legal",
    });
    if ("error" in footer) throw new Error(footer.error.message);

    const modalId = editor.createModal("Signup");
    if (typeof modalId !== "string") throw new Error(modalId.error.message);

    const modalCta = editor.insert(
      "cta",
      { label: campaign.ctaLabel, href: campaign.ctaHref },
      { modalId },
    );
    if ("error" in modalCta) throw new Error(modalCta.error.message);

    await db.pages.create({
      id: campaign.slug,
      config: editor.getConfig(),
    });
  } finally {
    editor.dispose();
  }
}
```

For nested slot layouts, insert a slot block first, then insert children with `{ after: firstChild.id }`. You can also assemble the full tree, run `validateConfig`, and `setConfig` with the parsed document.

## Operational notes

- Call `dispose()` after every job, including failed ones.
- Treat `getConfig()` and snapshots as immutable. Persist a copy if your store mutates objects.
- Failed commands leave the in-memory document unchanged. Persist only after the commands you care about succeed.
- If an author is editing the same page in the browser, the host decides last-write or version checks. The core does not merge concurrent sessions.
- On write, `richText` HTML is sanitized when `DOMParser` exists. Plain Node skips that sanitizer unless you provide a DOM implementation.

## Related

- [@qubix-editor/editor/core](/api/core) — methods, validation, history
- [Page config JSON](/guides/page-config) — document shape and stable ids
- [Validation & typing](/guides/validation) — safe-parse before persist or render
- [Catalog & custom blocks](/guides/catalog) — define the types these jobs update
- [Page runtime](/guides/page-runtime) — render the saved JSON on public routes
