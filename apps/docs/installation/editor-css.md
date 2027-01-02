---
title: Editor CSS
description: Overlay styles ship with @qubix-editor/editor/editor. Built-in Box CSS ships with /editor and /runtime. Hosts do not import a separate editor stylesheet.
---

# Editor CSS

Vue and Svelte import block styles through their runtimes. Angular embeds them in `QubixPage`. See [CSS in an SSR build](/guides/frameworks#css-in-a-vite-ssr-build) for React and Vue.

## React

Importing `@qubix-editor/editor/editor` injects overlay styles and built-in Box CSS. Importing `@qubix-editor/editor/runtime` injects built-in Box CSS for published pages.

Host apps do not import a separate editor stylesheet.

`qubix.Page` loads runtime styles. Opening `qubix.Editor` requests the overlay styles. Load modules that use `/editor` through `loadEditorOptions` as in the [website example](/examples/website-demo).

The inspector loads its component styles on demand. Its theme and reset use native CSS `@scope` on the editor and popover roots. Use a browser with `@scope` support and preserve that rule in your CSS build. Custom portal content should use its own styles.

Custom block styling stays in the host app. See [Responsive styling](/guides/responsive-styling) and [Built-in components](/guides/built-in-components).
