# Responsive styling

Qubix blocks can adapt layout between **mobile** and **desktop**. There are two separate mechanisms — use the right one for each case.

| Layer | Use for | Tool |
| --- | --- | --- |
| **Visual layout** | grids, spacing, widths | SCSS mixins |
| **Content / props** | variant, color, copy | `getValueForMode()` + device tuples in JSON |

Editor layout values (padding, max width, alignment) are unchanged — they still flow through `getQubixRootProps()` and the `qubix-layout` mixins (or equivalent global classes for built-in Box).

---

## Editor layout (padding, maxWidth)

Sidebar layout values use a **two-layer** pattern on each block root:

1. **Reset** — `getQubixRootProps()` always adds all layout CSS variables with `initial`, so nested blocks do not inherit a parent's `maxWidth` or padding.
2. **Values** — `getQubixRootProps()` then applies inline layout values set in the editor; these override the reset.

CSS custom properties inherit down the DOM tree. Without the reset, a nested Box with no layout settings would keep the parent's `--qubix-max-width`, `--qubix-padding-*`, etc.

| Component type | Root layout styles | Container sizing |
| --- | --- | --- |
| Custom blocks, Text, RichText, Image | `@include qubix-layout-root()` in SCSS module + `getQubixRootProps()` | `@include qubix-layout-container(...)` |
| Built-in Box | `.qubix-layout-root` class (injected by `/runtime` and `/editor`) + `getQubixRootProps()` | `.qubix-layout-container` class |

```tsx
import { getQubixRootProps } from "@qubix-editor/editor/integration";

const rootProps = getQubixRootProps(layout, { type: "myBlock" });

return (
  <div {...rootProps} className={styles.root}>
    <div className={styles.container}>...</div>
  </div>
);
```

---

## How it works

Layout source depends on the environment:

| Environment | Layout mode source | Frame width |
| --- | --- | --- |
| **Editor preview** | `QubixDeviceProvider` / `[data-preview-device]` on preview viewport | Configurable per device tab |
| **Modal preview** | same `QubixDeviceProvider` / `data-preview-device` on modal viewport | Matches active device tab width |
| **Published site** | `@media` breakpoint (SCSS) | browser width |

In the editor, **layout mode and frame width are separate**:

- preview device — which responsive layout to show (always desktop on desktop tab, mobile on mobile tab)
- frame width — visual size of the preview canvas only (1024 / 1144 / 1200 on desktop does not switch layout to mobile). This is not the selection “frame” chrome around a block — see [Architecture — Editor vocabulary](/overview/architecture#editor-vocabulary)

**Preview width options:**

| Tab | Available widths | Default | CSS layout |
| --- | --- | --- | --- |
| mobile | 375, 430, 480 | 375 | mobile |
| desktop | 1024, 1144, 1200 | 1200 | desktop |

**Breakpoint (published site only):**

- `<= 1024px` → mobile layout
- `>= 1025px` → desktop layout

---

## SCSS (CSS Modules) — recommended

Import responsive mixins alongside layout mixins. Use a **mobile-first** pattern: base styles are mobile; add desktop overrides with `qubix-desktop`.

```scss
@use "@qubix-editor/editor/integration/qubix-layout.scss" as *;
@use "@qubix-editor/editor/integration/qubix-responsive.scss" as *;

.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;

  @include qubix-desktop {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
```

Mixins use `[data-preview-device]` in the editor and `@media` on the published site — never both at once.

### Custom breakpoint

Override the variable before `@use`:

```scss
$qubix-breakpoint-md: 768px;
@use "@qubix-editor/editor/integration/qubix-responsive.scss" as *;
```

---

## JavaScript (Tailwind, CSS-in-JS, inline styles)

Pass `"mobile"` or `"desktop"` to `responsiveClass()` when you need layout-specific classes in JS:

```tsx
import { responsiveClass, useDevice } from "@qubix-editor/editor/integration";

function MyBlock({ mode }: { mode: "mobile" | "desktop" }) {
  return (
    <div
      className={responsiveClass(mode, {
        base: "grid gap-6",
        mobile: "grid-cols-1",
        desktop: "grid-cols-3",
      })}
    />
  );
}
```

| Export | Purpose |
| --- | --- |
| `useDevice()` | Device from `QubixProvider` / `QubixDeviceProvider` |
| `responsiveClass()` | Build `className` from base / mobile / desktop |
| `parsePreviewDeviceAttr()` | Parse `data-preview-device` value |
| `getPreviewDeviceFromElement()` | Nearest preview device from a DOM element |
| `PREVIEW_DEVICE_ATTR` | `"data-preview-device"` |

---

## Device tuples (content props only)

For values stored in page JSON and edited per device in the sidebar:

```tsx
import { useDevice, getValueForMode } from "@qubix-editor/editor/integration";

const device = useDevice();
const variant = getValueForMode(props.variant, device);
```

Tuple rules (`DeviceTuple<T>`):

- `[]` — cleared / unset
- `[value]` — same on all devices
- `[desktopValue, mobileValue]` — index `0` for desktop, index `1` for mobile
- `null` in a slot — unset for that device (`getValueForMode` returns `undefined`)

This resolves **what** to show, not **how** to lay it out. For grids, spacing, and widths, use SCSS mixins.

---

## Quick reference

```
Mobile-first SCSS:
  base styles             → mobile (always applied)
  @include qubix-desktop  → desktop via [data-preview-device] in editor, @media on publish

Editor preview:
  QubixDeviceProvider + [data-preview-device] on PreviewViewport
  layout follows preview device, not frame width

Published site:
  @media breakpoint only (SCSS mixins)

Breakpoint (published only):
  <= 1024px mobile  |  >= 1025px desktop

Editor layout (padding, maxWidth, alignment):
  getQubixRootProps() + qubix-layout mixins (or .qubix-layout-root for Box)
```

### Examples in the repo

Sandbox custom blocks under `apps/sandbox/src/features/customBlocks/blocks/`:

| Block | Pattern |
| --- | --- |
| Box (built-in) | `.qubix-layout-root` / `.qubix-layout-container` + Tailwind; `getQubixRootProps()` |
| FeatureGridSection, PricingSection | mobile 1-column grid → `qubix-desktop` 3 columns |
| SplitFeatureSection | mobile stack → `qubix-desktop` two columns + RTL reverse |
| HeroSection | smaller padding/gap on mobile → larger on desktop |
| PrimaryButton | full width on mobile → `width: auto` on desktop; `getValueForMode` for `variant` |

## Related

- [Editor styles](/guides/editor-styles) — overlay chrome vs block CSS
- [Built-in components](/guides/built-in-components) — Box layout classes
- [@qubix-editor/editor/integration](/api/integration) — `getQubixRootProps`, `getValueForMode`, responsive helpers
