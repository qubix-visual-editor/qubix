# CSS & SCSS assets

Static style assets exported from `@qubix-editor/editor`.

## editor.css

```
@qubix-editor/editor/editor.css
```

Editor chrome styles: HeroUI components, SCSS modules, built-in Box classes, React Flow canvas rules.

**Import only on editor pages.** Do not import on public marketing pages.

```tsx
import "@qubix-editor/editor/editor.css";
```

See [Editor styles](/guides/editor-styles).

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
| `qubix-desktop` | Desktop overrides (editor: `[data-preview-device]`, publish: `@media`) |

```scss
@use "@qubix-editor/editor/integration/qubix-responsive.scss" as *;

.grid {
  grid-template-columns: 1fr;

  @include qubix-desktop {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

Default breakpoint: `1025px`. Override with `$qubix-breakpoint-md` before `@use`.

## Package exports map

| Import path | File |
| --- | --- |
| `@qubix-editor/editor/editor.css` | `dist/lib/editor.css` |
| `@qubix-editor/editor/integration/qubix-layout.scss` | `dist/lib/integration/theme/qubix-layout.scss` |
| `@qubix-editor/editor/integration/qubix-responsive.scss` | `dist/lib/integration/theme/qubix-responsive.scss` |

## Host requirements

- Install `sass` if using SCSS mixins in custom blocks
- Tailwind classes on block roots use the **host's** Tailwind build, not the editor package

## Guides

- [Editor CSS](/installation/editor-css) — import and host shell
- [Editor styles](/guides/editor-styles) — brand / token overrides
- [Responsive styling](/guides/responsive-styling)
