---
title: Editor styles
description: Overlay chrome tokens for the on-page editor. Built-in Box CSS ships with /editor and /runtime.
---

# Editor styles

The on-page editor overlay ships its own CSS with `@qubix-editor/editor/editor`. Built-in Box layout classes ship with both `/editor` and `/runtime`. Custom block styling stays in the host app.

See [Editor CSS](/installation/editor-css) for when those styles load.

## Overlay chrome

`Controls` mounts a floating launcher and panel over the live page. Overlay UI uses these stable selectors:

| Selector | Role |
| --- | --- |
| `[data-qubix-embedded-ui]` | Overlay root |
| `[data-qubix-launcher]` | Edit launcher |
| `[data-inspector]` | Properties panel (HeroUI fields) |
| `[data-rich-text-format-toolbar]` | Rich-text format toolbar |
| `[data-qubix-popover]` | HeroUI popovers rendered in document portals |

The overlay is light-only. There is no public theme toggle or `initialTheme` prop.

## Token overrides

Overlay chrome, launcher, and portal colors are CSS custom properties on `[data-qubix-embedded-ui]`, `[data-qubix-launcher]`, and `[data-qubix-popover]`. A host stylesheet can override primitives after the editor entry loads.

```css
[data-qubix-embedded-ui],
[data-qubix-launcher],
[data-qubix-popover] {
  --accent: #2563eb;
  --accent-foreground: #ffffff;
  --background: #ffffff;
  --foreground: #18181b;
  --muted: #71717a;
  --border: #e4e4e7;
  --editor-field-bg: #f4f4f5;
}
```

| Token | Role |
| --- | --- |
| `--accent` / `--accent-foreground` | Selection, focus, and active-control accent |
| `--background` / `--foreground` | Overlay and popover surfaces |
| `--muted` | Secondary text |
| `--border` / `--separator` | Borders |
| `--editor-field-bg` | Form field background |

`colorPresets` on `createEditorFromCatalog` only affects sidebar color pickers for block props. It does not restyle overlay chrome.

## Built-in Box CSS

Built-in Box uses global classes injected by `/runtime` and `/editor`:

- `.qubix-layout-root`
- `.qubix-layout-container`
- `.qubix-slot-empty` (empty slot placeholder in the editor)

These classes control presentation only. The canvas reads `data-qubix-drop-parent`, `data-qubix-layout`, `data-qubix-drop-cell` and `data-qubix-reverse`. Use `getQubixDropParentProps(layout, { reverse })` on the layout element and `<RenderBlockChildren dropCells />` inside it. Set CSS direction and grid tracks on that same element. Qubix measures the rendered tracks and accounts for RTL. Use `hidden` for mounted inactive panels.

See [migration examples](/guides/slots#explicit-canvas-drop) and [layout mixins](/api/assets).

## Related

- [Editor CSS](/installation/editor-css) — auto-injected styles
- [Responsive styling](/guides/responsive-styling) — layout mixins, `getQubixRootProps()`, device breakpoints
- [CSS & SCSS assets](/api/assets) — layout mixins
- [Built-in components](/guides/built-in-components) — Box layout classes
