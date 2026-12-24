# `@qubix-editor/locale`

Locale messages for the Qubix editor. English is the default.

## Usage (dayjs-style)

```ts
import { setLocale } from "@qubix-editor/locale";
import "@qubix-editor/locale/ru";

setLocale("ru");
```

Without `setLocale`, the editor stays on English. Importing a locale only registers its dictionary.

## API

```ts
import { t, setLocale, getLocale, registerLocale } from "@qubix-editor/locale";

t("persistence.save");
t("context.confirmDelete", { title: "Promo" });
```
