---
title: Locales
description: Translate the Qubix editor chrome with @qubix-editor/locale. English is default; register extra locales with dayjs-style imports.
---

# Locales

Editor UI chrome (buttons, panels, toasts, shortcuts, aria labels) is translated via a separate package: **`@qubix-editor/locale`**.

English is always registered and active by default. Extra locales are registered with a side-effect import, then activated with `setLocale` — the same pattern as dayjs.

::: tip Scope
`@qubix-editor/locale` covers **editor chrome only**. Block names, descriptions, and field labels from your catalog stay in the host app / catalog definitions.
:::

## Install

`@qubix-editor/editor` already depends on `@qubix-editor/locale`. Install it explicitly when you call `setLocale` or import a locale entry in the host app:

::: code-group

```bash [npm]
npm install @qubix-editor/locale
```

```bash [pnpm]
pnpm add @qubix-editor/locale
```

```bash [yarn]
yarn add @qubix-editor/locale
```

:::

## Switch to Russian

Register the dictionary, then activate it **before** mounting the editor:

```ts
import { setLocale } from "@qubix-editor/locale";
import "@qubix-editor/locale/ru";

setLocale("ru");
```

| Step | What it does |
| --- | --- |
| `import "@qubix-editor/locale/ru"` | Registers the `ru` message map (side effect) |
| `setLocale("ru")` | Makes Russian the active locale |

Without `setLocale`, the editor stays on English even if you imported `ru`.

## Full host example

```tsx
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";
import "@qubix-editor/editor/editor.css";
import { setLocale } from "@qubix-editor/locale";
import "@qubix-editor/locale/ru";

setLocale("ru");

const { renderEditor, validateConfig } = createEditorFromCatalog({
  catalogGroups: appQubixNodesCatalogGroups,
});

// … validate and renderEditor as usual
```

## Built-in locales

| Locale | How to load | Notes |
| --- | --- | --- |
| `en` | Built into `@qubix-editor/locale` | Default — no import needed |
| `ru` | `import "@qubix-editor/locale/ru"` | Then `setLocale("ru")` |

## Custom locales

Register any dictionary that covers the English keys (missing keys fall back to `en`):

```ts
import { registerLocale, setLocale, type Messages } from "@qubix-editor/locale";

const de: Messages = {
  "persistence.save": "Speichern",
  "persistence.publish": "Veröffentlichen",
  // …remaining keys, or rely on English fallback
};

registerLocale("de", de);
setLocale("de");
```

## Reading messages

```ts
import { t, getLocale } from "@qubix-editor/locale";

getLocale(); // "en" | "ru" | …
t("persistence.save");
t("context.confirmDelete", { title: "Promo" });
```

Keys are typed from the English dictionary (`MessageKey`). Interpolation uses `{param}` placeholders.

## When to call `setLocale`

Call it once at app bootstrap, before the first editor render. Locale is a module singleton — there is no `locale` option on `createEditorFromCatalog` / `renderEditor`.

Changing locale after mount does not automatically re-render existing UI; set the locale before mount for predictable results.

## Related

- [@qubix-editor/locale API](/api/locale) — exports and types
- [Packages](/installation/packages) — install matrix
- [Editor runtime](/guides/editor-runtime) — mounting the editor
