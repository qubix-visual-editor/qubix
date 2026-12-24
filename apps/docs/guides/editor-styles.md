---
title: Editor styles
description: Customize editor chrome theme tokens, portals, and brand colors. For import and host shell setup, see Editor CSS.
---

# Editor styles

Customize editor chrome theme (light/dark tokens, brand colors, portals). For **when and how to import** `editor.css`, flex host shell rules, and DOM zone ownership, see [Editor CSS](/installation/editor-css).

## Popovers and portals

Select, Dropdown, and ComboBox render into document portals outside `[data-qubix-editor]`. HeroUI portal classes (`.popover`, `.select__popover`, …) carry component styling for overlays — include them when overriding brand tokens below.

## Theme switching

The editor theme is controlled via a light/dark toggle in the preview toolbar (bottom-right).

- `[data-qubix-editor]` receives `data-theme="light"` or `data-theme="dark"`
- Light and dark tokens apply via `html:has([data-qubix-editor][data-theme="light|dark"])` and to HeroUI portal popovers on the same page
- User preference is persisted in `localStorage` under `qubix-editor-theme`
- On first visit (no stored value), the initial theme follows `prefers-color-scheme`

There is no public JS theme API. Light/dark is a **mode** (toolbar toggle + `localStorage`); brand colors are customized via CSS variable overrides below.

## Brand / token overrides

Editor chrome colors are CSS custom properties. After importing `editor.css`, a host stylesheet can override **primitives**; semantic and derived tokens (`--editor-toolbar-bg`, selection tints, etc.) follow via `var()` / `color-mix`.

### Selectors

Override both the editor root and HeroUI portal popovers (they live outside `[data-qubix-editor]`):

```css
[data-qubix-editor][data-theme="light"],
html:has([data-qubix-editor][data-theme="light"])
  :is(
    .popover,
    .dropdown__popover,
    .select__popover,
    .combo-box__popover,
    .autocomplete__popover
  ) {
  --accent: oklch(0.55 0.18 131);
  --background: oklch(1 0 0);
  --foreground: oklch(0.153 0.006 107.1);
  /* other primitives as needed */
}

[data-qubix-editor][data-theme="dark"],
html:has([data-qubix-editor][data-theme="dark"])
  :is(
    .popover,
    .dropdown__popover,
    .select__popover,
    .combo-box__popover,
    .autocomplete__popover
  ) {
  --accent: oklch(0.62 0.18 131);
  /* ... */
}
```

Load host overrides **after** `editor.css` so they win on equal specificity. If the user can toggle light/dark, define both modes.

### Primitive tokens

These are the stable integration contract (defined per mode in the package theme):

| Token | Role |
| ----- | ---- |
| `--accent` / `--accent-foreground` | Brand accent and contrast text |
| `--background` / `--background-secondary` | Editor chrome backgrounds |
| `--foreground` / `--muted` | Primary and muted text |
| `--surface` / `--surface-secondary` / `--surface-tertiary` | Panels, raised surfaces |
| `--border` | Borders / separators base |
| `--default` / `--default-foreground` | Default control fill |
| `--danger` / `--danger-foreground` | Destructive |
| `--success` / `--success-foreground` | Success |
| `--warning` / `--warning-foreground` | Warning |
| `--field-placeholder` | Form placeholder text |
| `--editor-floating-shadow` | Floating chrome shadow |
| `--editor-inactive-track` | Inactive track / rail |
| `--editor-padding-highlight` | Padding zone highlight |
| `--editor-size-resize-handle` | Resize handle (defaults to `var(--accent)`) |
| `--editor-field-bg` | Form field background |

Dark mode also sets `--link: var(--accent)` on primitives; light mode maps `--link` from `--accent` in the theme assembly.

### Caveats

- Prefer overriding primitives. Touch semantic/derived tokens only when you need a one-off (e.g. light mode sets `--editor-border` explicitly after derived tokens — override it separately if needed).
- This is **not** `colorPresets` on `createEditorFromCatalog` — that only affects sidebar color pickers for block props.
- To force an initial mode before mount, set `localStorage.setItem("qubix-editor-theme", "light" | "dark")`. There is no `initialTheme` prop today.

## Editor component styling (package maintainers)

Each editor UI unit uses co-located SCSS:

```
ComponentFolder/
  ComponentName.tsx
  styles.module.scss
  index.ts
```

Shared mixins live in `features/Editor/styles/`:

- `_mixins.scss` — flex layouts, icon buttons, frame edges, resize handles
- `floatingChrome.module.scss` — shared floating toolbar / sidebar panel chrome
- `canvasChrome.module.scss` — selection overlays, resize handles, drop zones

Design tokens are CSS custom properties assembled from `src/features/Editor/styles/theme/` and imported in `src/index.css`.

## Related

- [Editor CSS](/installation/editor-css) — import, flex host shell, DOM zones
- [Responsive styling](/guides/responsive-styling) — layout mixins, `getQubixRootProps()`, device breakpoints
- [CSS & SCSS assets](/api/assets) — editor.css and layout mixins
