---
title: "@qubix-editor/locale"
description: Locale registry and message API for Qubix editor chrome. Default English; register locales via side-effect imports.
---

# @qubix-editor/locale

Locale messages and registry for the editor chrome. Published separately from `@qubix-editor/editor`.

## Install

```bash
npm install @qubix-editor/locale
```

`@qubix-editor/editor` lists `@qubix-editor/locale` as a dependency. Add it in the host when you import locale entry points or call `setLocale` directly.

## Subpath exports

| Import | Description |
| --- | --- |
| `@qubix-editor/locale` | `t`, `setLocale`, `getLocale`, `registerLocale`, `en`, `ruLauncherMessages`, types |
| `@qubix-editor/locale/ru` | Registers the Russian dictionary (side effect) |

## Usage

```ts
import { setLocale, t, getLocale, registerLocale } from "@qubix-editor/locale";
import "@qubix-editor/locale/ru";

setLocale("ru");

t("embedded.save"); // "Сохранить черновик"
getLocale(); // "ru"
```

English is registered when you import `@qubix-editor/locale` (or when `@qubix-editor/editor` loads it). It remains the active locale until you call `setLocale`.

## Load Russian editor messages on demand

The sandbox registers the small set of launcher labels before rendering the page.

```ts
import { registerLocale, ruLauncherMessages, setLocale } from "@qubix-editor/locale";

registerLocale("ru", ruLauncherMessages);
setLocale("ru");
```

Import `@qubix-editor/locale/ru` inside the [lazy editor options module](/guides/editor-runtime#load-on-demand) to register the full dictionary on first open. If the host also uses other Russian messages before opening the editor, import the full dictionary at startup.

## API

### `setLocale(code)`

Activates a previously registered locale. Throws if the locale was never registered.

### `getLocale()`

Returns the active locale code (`"en"` by default).

### `registerLocale(code, messages)`

Stores a message map for `code`. Built-in `ru` does this on import; use this for custom locales.

### `t(key, params?)`

Resolves a typed message key for the active locale. Missing keys fall back to English, then to the key string itself.

```ts
t("embedded.save");
t("embedded.selectedCount", { count: 2 }); // "2 selected"
```

Placeholders in messages use `{name}` syntax.

### `en` / `MessageKey`

`en` is the full English dictionary. `MessageKey` is `keyof typeof en` — use it to type keys and to ensure custom locale maps cover the same keys.

## Types

| Type | Description |
| --- | --- |
| `LocaleCode` | `string` locale id |
| `Messages` | `Record<string, string>` |
| `MessageParams` | `Record<string, string \| number>` for interpolation |
| `MessageKey` | Typed keys from the English dictionary |

## Related

- [Locales guide](/guides/locales) — host setup and dayjs-style pattern
- [@qubix-editor/editor/editor](/api/editor) — editor factory (no locale option; use this package)
