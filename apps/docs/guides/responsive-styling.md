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

`QubixProvider` wraps each page in a named container `qubix` with `container-type: inline-size`. Layout follows that container's width in the editor and on the published site.

| Environment | Layout mode source | Frame width |
| --- | --- | --- |
| **Published site** | Container width (`@container qubix` and `useDevice()`) | Natural page width |
| **Editor preview** | Same container width after Mobile / Desktop change the canvas | Mobile up to 390px; Desktop fills the parent, or stays 1025px and scales down |
| **Modal preview** | Same page container, unless the host portals content to `body` | Matches the open page canvas |

**Breakpoint:**

- container `<= 1024px` → mobile layout
- container `>= 1025px` → desktop layout

Opening the editor starts a Mobile preview on phones and a Desktop preview elsewhere. Resizing the window keeps the selected preview. Closing the editor restores the natural container width.

The editor Mobile and Desktop buttons change canvas width. They do not force a layout independent of that width. A Desktop preview on a parent narrower than 1025px keeps a 1025px canvas and scales it to the available width. CSS and React both read the width before that visual scale.

The floating editor panel overlays the page. Its width is not subtracted from the canvas.

Arbitrary site rules based on the browser window, such as `md:` utilities, keep following the viewport.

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

The mixin emits `@container qubix (min-width: 1025px)`. Keep block styles inside the Qubix page container.

### Custom breakpoint

Override the Sass variable before `@use`, and set the same pixel value on the container so React uses it too:

```scss
$qubix-breakpoint-md: 768px;
@use "@qubix-editor/editor/integration/qubix-responsive.scss" as *;
```

```css
[data-qubix-container] {
  --qubix-desktop-min: 769px;
}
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
| `useDevice()` | Device from the measured `qubix` container |
| `responsiveClass()` | Build `className` from base / mobile / desktop |
| `parsePreviewDeviceAttr()` | Parse `data-preview-device` value |
| `getPreviewDeviceFromElement()` | Nearest preview device from a DOM element |
| `PREVIEW_DEVICE_ATTR` | `"data-preview-device"` |

`mode` on `qubix.Page` / `renderPage` is the value used before the first measurement and during SSR. After the container is measured, width becomes the source of truth so JS tuples stay aligned with `@container` styles. `QubixDeviceProvider` can still override a subtree.

`data-preview-device` remains on the canvas while editing and records the chosen preview. Layout no longer keys off that attribute.

---

## Portals outside the page container

Content portaled to `document.body` leaves the `qubix` container, so `@container` rules do not apply. React context still flows through the portal. To keep CSS aligned with the canvas, make the portal root a `qubix` container with the same logical width as the page container before scale, and keep `useQubixDropOwnerProps()` for drops.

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
  @include qubix-desktop  → desktop when the qubix container is at least 1025px

Published site and editor:
  layout follows the named container width

Editor preview:
  Mobile canvas up to 390px
  Desktop canvas fills the parent, or stays 1025px and scales down

Breakpoint:
  <= 1024px mobile  |  >= 1025px desktop

Editor layout (padding, maxWidth, alignment):
  getQubixRootProps() + qubix-layout mixins (or .qubix-layout-root for Box)
```

### Examples in the repo

Sandbox custom blocks under `apps/sandbox/src/features/customBlocks/`:

| Block | Pattern |
| --- | --- |
| Box (built-in) | `.qubix-layout-root` / `.qubix-layout-container` + Tailwind; `getQubixRootProps()` |
| Orbit | Container queries stack the cover text and poster on narrow canvases |
| Flights | Container units and a compact schedule for narrow canvases |
| Quiz | Two columns collapse into one based on the block width |

## Related

- [Editor styles](/guides/editor-styles) — overlay chrome vs block CSS
- [Built-in components](/guides/built-in-components) — Box layout classes
- [@qubix-editor/editor/integration](/api/integration) — `getQubixRootProps`, `getValueForMode`, responsive helpers
