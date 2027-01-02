# React, Vue, Angular and Svelte

Use one JSON document and a matching catalog in each app. The renderer is isomorphic. It can generate HTML on the server and run in the browser. The visual editor needs a browser. For the smallest working example, start with [Quick start](/overview/getting-started).

| Site | Runtime | Native blocks |
| --- | --- | --- |
| React | `@qubix-editor/react/runtime` | `@qubix-editor/react/integration` |
| Vue 3.5 | `@qubix-editor/vue/runtime` | `@qubix-editor/vue/integration` |
| Svelte 5 | `@qubix-editor/svelte/runtime` | `@qubix-editor/svelte/integration` |
| Angular 20.3 | `@qubix-editor/angular/runtime` | `@qubix-editor/angular/integration` |

Existing React apps can keep all `@qubix-editor/editor/*` imports, including SCSS and `renderModal`. The React package re-exports those modules. For server code, use `@qubix-editor/core` and its `/catalog`, `/schema` and `/validation` entries. Core requires Zod 4.1.5 or a compatible 4.x version.

## Live demos

<!--@include: @/snippets/framework-demos.md-->

In Vue, Angular and Svelte, the first load includes the page renderer and the **Open editor** button. Clicking it dynamically imports `@qubix-editor/overlay`, including its own React runtime. To see the split, open the Network panel, filter by JS and compare requests before and after the click.

## Server rendering

Use `@qubix-editor/core` to validate or update JSON in Node.js. To generate **HTML**, use your framework’s page component. Use [the runtime setup](/overview/getting-started#create-the-runtime) in `qubix.ts`. Import `qubix` from that file, validate the saved JSON and use the successful result’s `data` as `page`. Omit editor controls. For a dedicated public renderer in all four frameworks, see [`createRendererFromCatalog`](/guides/page-runtime#basic-usage).

::: code-group

```tsx [React]
import { renderToString } from "react-dom/server";
import { qubix } from "./qubix";

const html = renderToString(<qubix.Page config={page} />);
```

```ts [Vue]
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { qubix } from "./qubix";

const html = await renderToString(createSSRApp(qubix.Page, { config: page }));
```

```ts [Svelte]
import { render } from "svelte/server";
import { qubix } from "./qubix";

const html = render(qubix.Page, { props: { config: page } }).body;
```

```ts [Angular]
import { Component, provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";
import { QubixPage } from "@qubix-editor/angular/runtime";
import { qubix } from "./qubix";

@Component({
  selector: "app-root",
  imports: [QubixPage],
  template: '<qubix-page [runtime]="runtime" [config]="config" />',
})
class PublishedPage {
  readonly runtime = qubix;
  readonly config = page;
}

const html = await renderApplication(
  context => bootstrapApplication(PublishedPage, {
    providers: [provideZonelessChangeDetection(), provideServerRendering()],
  }, context),
  { document: "<app-root></app-root>", url: "/" },
);
```

:::

### CSS in a Vite SSR build

React, Vue and Svelte import CSS from their runtimes. Plain Node.js cannot load those CSS imports directly. In Vite, bundle the relevant packages into the server build so Vite processes the CSS. Keep the corresponding styles in your client build. Angular compiles the shared styles into `QubixPage`.

```ts
// vite.config.ts
import { defineConfig } from "vite";

export default defineConfig({
  ssr: { noExternal: [/^@qubix-editor\/(react|editor|vue|svelte|core)(\/|$)/] },
});
```

In SvelteKit, add the `ssr` option to your existing Vite configuration with the `sveltekit()` plugin. Pass validated JSON to the page and create the renderer inside the app. Keep component references out of serialized load data. Use `$state.raw` for editable drafts and replace the document in `onChange`.

### From HTML to an interactive page

- Serialize the same validated page for the client. Keep block IDs and the initial `mode` identical. The default is `desktop`. The browser measures the container after mount.
- Keep browser APIs out of custom blocks’ server render paths. Use your framework’s mount hooks for DOM access. Render the editor controls after mount on routes for authors.
- Sanitize externally supplied RichText HTML before storing or rendering it. The renderer expects trusted HTML. The DOM-based `sanitizeRichTextHtml` helper needs a DOM environment.
- Serve the CSS and hydrate with your framework’s normal entry point. HTML alone displays content. Hydration connects actions, dialogs and responsive measurements.

The integration suite renders nested Box, Text and RichText blocks to HTML with React DOM Server, Vue Server Renderer, Svelte and Angular Platform Server. It checks server output separately from browser editing. It also checks Svelte hydration in Chrome and prerenders a CLI-generated block in SvelteKit.

## Built-in blocks

Use `createQubix({ catalog: builtInCatalog })` for all four blocks. Import individual components when assembling your own catalog.

::: code-group

```ts [React]
import { Box, Text, Image, RichText } from "@qubix-editor/react/integration";
```

```ts [Vue]
import { Box, Text, Image, RichText } from "@qubix-editor/vue/integration";
```

```ts [Svelte]
import { Box, Text, Image, RichText } from "@qubix-editor/svelte/integration";
```

```ts [Angular]
import { Box, Text, Image, RichText } from "@qubix-editor/angular/integration";
```

:::

## Custom blocks

The runtime supplies `rootProps` for the block’s outer element. Spread them in React, bind them in Vue or apply `QubixRootDirective` in Angular. The examples below register a `hero` with an editable title. The optional Details link requires the [site dialog](#modals-actions-and-editing).

::: code-group

```tsx [React]
import type { QubixRootProps } from '@qubix-editor/react/integration'

export function Hero({ title, rootProps }: { title: string, rootProps: QubixRootProps }) {
  return (
    <section {...rootProps}>
      <h1 data-editable-text="title">{title}</h1>
    </section>
  )
}
```

```vue [Vue]
<!-- Hero.vue -->
<script setup lang="ts">
import type { QubixRootProps } from '@qubix-editor/vue/integration'
defineOptions({ inheritAttrs: false })
defineProps<{ title: string, rootProps: QubixRootProps }>()
</script>

<template>
  <section v-bind="rootProps">
    <h1 data-editable-text="title">{{ title }}</h1>
    <a href="modal://details">Details</a>
  </section>
</template>
```

```svelte [Svelte]
<!-- Hero.svelte -->
<script lang="ts">
  import type { SvelteBlockProps } from "@qubix-editor/svelte/integration";
  let { rootProps, title, renderChildren }: SvelteBlockProps & { title: string } = $props();
</script>

<section {...rootProps}>
  <h1 data-editable-text="title">{title}</h1>
  <a href="modal://details">Details</a>
  {@render renderChildren()}
</section>
```

```ts [Angular]
import { Component, input } from '@angular/core'
import { QubixRootDirective, type QubixRootProps } from '@qubix-editor/angular/integration'

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [QubixRootDirective],
  template: `
    <section [qubixRoot]="rootProps()">
      <h1 data-editable-text="title">{{ title() }}</h1>
      <a href="modal://details">Details</a>
    </section>
  `,
})
export class Hero {
  readonly title = input.required<string>()
  readonly rootProps = input.required<QubixRootProps>()
}
```

:::

Create `qubix.ts` with the same block type and fields in each site. Only the component and package imports change.

::: code-group

```ts [React]
import {
  builtInCatalog, createQubix, defineBlock,
  defineCatalog, mergeQubixNodeCatalogs,
} from '@qubix-editor/react/runtime'
import { field } from '@qubix-editor/react/schema'
import { Hero } from './Hero'

const site = defineCatalog([
  defineBlock({
    type: 'hero',
    name: 'Hero',
    props: { title: field.text({ label: 'Title', default: 'Welcome' }) },
    component: Hero,
  }),
])

export const qubix = createQubix({
  catalog: mergeQubixNodeCatalogs(builtInCatalog, site),
  actionNames: ['addToCart'],
})
```

```ts [Vue]
import {
  builtInCatalog, createQubix, defineBlock,
  defineCatalog, mergeQubixNodeCatalogs,
} from '@qubix-editor/vue/runtime'
import { field } from '@qubix-editor/vue/schema'
import Hero from './Hero.vue'

const site = defineCatalog([
  defineBlock({
    type: 'hero',
    name: 'Hero',
    props: { title: field.text({ label: 'Title', default: 'Welcome' }) },
    component: Hero,
  }),
])

export const qubix = createQubix({
  catalog: mergeQubixNodeCatalogs(builtInCatalog, site),
  actionNames: ['addToCart'],
})
```

```ts [Svelte]
import {
  builtInCatalog, createQubix, defineBlock,
  defineCatalog, mergeQubixNodeCatalogs,
} from '@qubix-editor/svelte/runtime'
import { field } from '@qubix-editor/svelte/schema'
import Hero from './Hero.svelte'

const site = defineCatalog([
  defineBlock({
    type: 'hero',
    name: 'Hero',
    props: { title: field.text({ label: 'Title', default: 'Welcome' }) },
    component: Hero,
  }),
])

export const qubix = createQubix({
  catalog: mergeQubixNodeCatalogs(builtInCatalog, site),
  actionNames: ['addToCart'],
})
```

```ts [Angular]
import {
  builtInCatalog, createQubix, defineBlock,
  defineCatalog, mergeQubixNodeCatalogs,
} from '@qubix-editor/angular/runtime'
import { field } from '@qubix-editor/angular/schema'
import { Hero } from './hero.component'

const site = defineCatalog([
  defineBlock({
    type: 'hero',
    name: 'Hero',
    props: { title: field.text({ label: 'Title', default: 'Welcome' }) },
    component: Hero,
  }),
])

export const qubix = createQubix({
  catalog: mergeQubixNodeCatalogs(builtInCatalog, site),
  actionNames: ['addToCart'],
})
```

:::

If you share a catalog with a server, define it without components in `@qubix-editor/core/catalog`. Attach native components on each site. This example replaces the built-in image component.

```ts
import { coreQubixNodesCatalog } from '@qubix-editor/angular/catalog'
import { Box, Text, RichText } from '@qubix-editor/angular/integration'
import { createQubix, withCatalogComponents } from '@qubix-editor/angular/runtime'
import { ProductImage } from './product-image.component'

const catalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box, text: Text, richText: RichText, image: ProductImage,
})
export const qubix = createQubix({ catalog })
```

## Children and dialogs

- **React** — use `RenderBlockChildren` and the existing `renderModal` callback. The registry passes `layout` and `styles` as before. If you forward remaining props to a DOM element, destructure `rootProps` first. An existing field named `rootProps` retains its document value. Use `getQubixRootProps` manually for that block. See [the catalog guide](./catalog) for React helpers.
- **Vue** — use the default slot or `RenderBlockChildren` inside a drop parent. Read the device with `useDevice()` and open dialogs with `useQubixModalRuntime()`.
- **Svelte** — render `{@render renderChildren()}` or pass the raw `children` array to `<RenderBlockChildren {children} dropCells />` inside a drop parent. Use `const device = useDevice()` and read `device()` reactively.
- **Angular** — import `RenderBlockChildren` and apply `qubixChildren` to a drop parent. Bind `[children]` and `[dropCells]="true"`. Use `inject(QubixModalRuntime)` to open dialogs.

## Modals, actions and editing

The site supplies the dialog. Pass `modalComponent: SiteDialog` to the Vue, Angular or Svelte factory. The component receives `modalId`, `modals`, `isOpen`, `mode`, `blocks` and `onClose`. Place a Vue default slot, Svelte `{@render children()}` or Angular `<ng-content />` in the dialog body. Call the supplied function when closing. Your dialog owns styling, focus management and Escape. Without a host, Qubix displays no dialog.

A link to `modal://details` looks up `config.modals.details`. A link to `action://addToCart` invokes the page's `actions.addToCart` callback with the originating node, node ID and link context. Ordinary URLs retain their browser behavior. Keep the action implementation in your application.

The Vue, Angular and Svelte editor controls load the Web Component and its bundled React runtime when activated. The public page renders HTML for RichText. The interactive Tiptap editor is loaded on demand.

Use `onSave` to persist a draft and `onPublish` to publish a snapshot. Return a promise that rejects on failure. Only update your public page after publication succeeds. The editor controls also accept `uploadFile` and [collaboration settings](/guides/collaboration#connect-your-editor) with `room` and `endpoint` for Vue, Angular and Svelte. React accepts a render callback for the client.
