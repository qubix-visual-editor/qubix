# CSS & SCSS assets

Static style assets exported from `@qubix-editor/editor`.

## Auto-injected CSS

`@qubix-editor/editor/editor` injects overlay styles and built-in Box classes (`.qubix-layout-root`, `.qubix-layout-container`, empty-slot placeholder).

`@qubix-editor/editor/runtime` injects the same built-in Box classes for published pages.

Hosts do not import a separate editor CSS file. See [Editor CSS](/installation/editor-css) and [Editor styles](/guides/editor-styles).

## qubix-layout.scss

```
@qubix-editor/editor/integration/qubix-layout.scss
```

SCSS mixins for editor layout integration on custom block roots:

| Mixin | Purpose |
| --- | --- |
| `qubix-layout-root()` | Reset + layout CSS variables on block root |
| `qubix-layout-container(...)` | Container sizing inside block root |

```scss
@use "@qubix-editor/editor/integration/qubix-layout.scss" as *;

.root {
  @include qubix-layout-root();
}

.container {
  @include qubix-layout-container();
}
```

Pair with `getQubixRootProps()` in the React component.

## qubix-responsive.scss

```
@qubix-editor/editor/integration/qubix-responsive.scss
```

SCSS mixins for mobile-first responsive layout:

| Mixin | Purpose |
| --- | --- |
| `qubix-desktop` | Desktop overrides when the named `qubix` container is at least 1025px |

```scss
@use "@qubix-editor/editor/integration/qubix-responsive.scss" as *;

.grid {
  grid-template-columns: 1fr;

  @include qubix-desktop {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

Default breakpoint: `1025px`. Override with `$qubix-breakpoint-md` before `@use`, and set `--qubix-desktop-min` on `[data-qubix-container]` to the same desktop minimum so React uses that threshold too.

The mixin queries the page container created by `QubixProvider`. Window-based site rules keep their previous behavior.

## Package exports map

| Import path | File |
| --- | --- |
| `@qubix-editor/editor/integration/qubix-layout.scss` | `dist/lib/integration/theme/qubix-layout.scss` |
| `@qubix-editor/editor/integration/qubix-responsive.scss` | `dist/lib/integration/theme/qubix-responsive.scss` |

## Host requirements

- Install `sass` if using SCSS mixins in custom blocks
- Tailwind classes on block roots use the **host's** Tailwind build, not the editor package

## Guides

- [Editor CSS](/installation/editor-css) — auto-injected styles
- [Editor styles](/guides/editor-styles) — overlay chrome tokens
- [Responsive styling](/guides/responsive-styling)
