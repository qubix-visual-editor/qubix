---
title: Editor CSS
description: Import @qubix-editor/editor/editor.css on editor pages. Flex host shell rules, scoped styles, and safe integration with your app layout.
---

# Editor CSS

Import `@qubix-editor/editor/editor.css` on pages that mount the editor. Do not import it on public marketing pages that never render the editor.

```tsx
import "@qubix-editor/editor/editor.css";
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";
```

## Flex host shell

When the editor is mounted inside a flex column (e.g. `.doc-editor`), **do not** set `height: auto` on `[data-qubix-editor]` — it breaks the flex height chain and collapses the layout to `0px` height.

```css
/* Good */
.doc-editor [data-qubix-editor] {
  flex: 1 1 0;
  min-height: 0;
}

/* Bad — collapses editor chrome */
.doc-editor [data-qubix-editor] {
  height: auto;
}
```

The editor root uses `display: flex; flex-direction: column` and `height: 100svh` by default. In embedded hosts, override height via flex (`flex: 1 1 0`) instead of `height: auto`.

## What editor.css contains

| Layer | Scoped to | Purpose |
| ----- | --------- | ------- |
| HeroUI theme tokens | `data-theme` on `[data-qubix-editor]` + portal popover classes | Editor UI colors, radii, spacing |
| HeroUI component styles | `@heroui/styles` | Input, Select, Tabs, Modal, Dropdown, etc. |
| Editor SCSS modules | hashed class names | Sidebar, toolbar, canvas chrome, forms layout |
| `.qubix-*` integration classes | global (used inside `[data-qubix-editor]`) | Built-in Box layout, empty slot placeholder |
| Preview editor rules | `[data-qubix-editor]` | React Flow canvas, disable links while editing |

## DOM zones

```
Host page
└── [data-qubix-editor]          ← editor root (App)
      ├── Editor chrome          ← SCSS modules + HeroUI
      └── [data-preview-area]
            └── [data-qubix-root]  ← each catalog block root
                  └── host markup  ← host Tailwind / SCSS
```

### Who owns styles where

| Zone | Style owner |
| ---- | ----------- |
| Outside `[data-qubix-editor]` | Host only |
| Editor chrome | `@qubix-editor/editor/editor.css` |
| `[data-qubix-root]` custom blocks | Host catalog CSS |
| `[data-qubix-root]` built-in Box | `.qubix-*` classes from `editor.css` |

## Host catalog blocks

### Tailwind on block roots

Tailwind classes on `[data-qubix-root]` use **the host's** Tailwind build. Editor chrome does not ship Tailwind utilities, so host classes are not overridden.

### SCSS modules (recommended)

Use `getQubixRootProps()` + SCSS modules for layout reset and block styling. See [Responsive styling](/guides/responsive-styling).

```tsx
import { getQubixRootProps } from "@qubix-editor/editor/integration";

const rootProps = getQubixRootProps(layout, { type: "myBlock" });

return (
  <div {...rootProps} className={styles.root}>
    <div className={styles.container}>...</div>
  </div>
);
```

### Do not use `.qubix-*` in custom blocks

Classes like `.qubix-layout-root`, `.qubix-flex-col` are reserved for built-in integration components.

## Built-in Box

Box uses namespaced classes from `editor.css` (`.qubix-layout-root`, `.qubix-flex-col`, etc.). Box layout in the editor requires `editor.css` to be loaded.

## Theme switching

The editor theme is controlled via a light/dark toggle in the preview toolbar.

- `[data-qubix-editor]` receives `data-theme="light"` or `data-theme="dark"`
- User preference is persisted in `localStorage` under `qubix-editor-theme`
- On first visit, the initial theme follows `prefers-color-scheme`

To rebrand editor chrome colors, override CSS variables after importing `editor.css`. See [Brand / token overrides](/guides/editor-styles#brand--token-overrides).

## Isolation guarantees

1. **Editor chrome** — SCSS modules use hashed class names that do not clash with host CSS.
2. **HeroUI** — ships global utility classes via `@heroui/styles`; import `editor.css` only on editor pages.
3. **Catalog blocks** — styles inside `[data-qubix-root]` come from the host catalog, not editor chrome.

## Related

- [Editor styles](/guides/editor-styles) — brand / token overrides and theme customization
- [Responsive styling](/guides/responsive-styling) — layout mixins and device breakpoints
- [CSS & SCSS assets](/api/assets) — export paths for CSS and SCSS
