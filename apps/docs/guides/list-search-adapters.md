# List search adapters

List fields can connect to external search APIs via **list search adapters**. The editor shows a search picker in the characteristics sidebar.

## Register an adapter

```tsx
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";
import { npmSearchAdapter } from "./npmSearchAdapter";

const editor = createEditorFromCatalog({
  catalog,
  listSearchAdapters: [npmSearchAdapter],
});
```

Adapters supplied to a factory stay local to that editor. They take precedence over a global adapter with the same key. To share an adapter across all editors, register it explicitly.

```tsx
import { registerListSearchAdapter } from "@qubix-editor/editor/editor";

registerListSearchAdapter(npmSearchAdapter);
```

## Adapter shape

```tsx
import type { ListSearchAdapter } from "@qubix-editor/editor/editor";

type PackageItem = { name: string; version: string; description: string };
type SearchResult = { name: string; version: string; description: string };

export const npmSearchAdapter: ListSearchAdapter<PackageItem, SearchResult> = {
  key: "npm",
  hint: "Searches the public npm registry",
  search: async ({ query, signal }) => {
    const response = await fetch(
      `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=12`,
      { signal },
    );
    const data = await response.json();
    return (data.objects ?? []).map(({ package: pkg }) => ({
      name: pkg.name,
      version: pkg.version,
      description: pkg.description ?? "",
    }));
  },
  mapResultToListItem: (result) => ({
    name: result.name,
    version: result.version,
    description: result.description,
  }),
  getResultTitle: (result) => result.name,
  getResultSubtitle: (result) => result.version,
  getListItemId: (item) => item.name,
};
```

| Property | Description |
| --- | --- |
| `key` | Unique adapter id — referenced in field metadata |
| `hint?` | Optional help text under the search input |
| `refreshable?` | When `true`, shows a refresh button that re-fetches existing list items via `search` with `context === "refresh"` |
| `contexts?` | Optional select options (`{ id, label }[]`). When set, the picker shows a context select and passes the selected `id` to `search` |
| `search({ query, signal, context?, items? })` | Async search. Receives `query`, `AbortSignal`, optional context id, and optional current list items |
| `mapResultToListItem(result)` | Map a search hit to a list item stored in page config |
| `getResultTitle(result)` | Primary label in search results |
| `getResultSubtitle?` | Secondary line in search results |
| `getResultImage?` | Optional thumbnail URL |
| `getListItemId(item)` | Stable id for list items (deduplication) |

Picker label and input placeholder are set on the field via `searchPicker.title` / `searchPicker.searchPlaceholder`, not on the adapter.

`ListSearchAdapterRegistryEntry` is the type-erased form used in the global registry.

## Search context

When one adapter needs different request shapes, declare `contexts` on the adapter. The picker shows a select above the search input and passes the selected id in `context`:

```tsx
export const mediaSearchAdapter: ListSearchAdapter<MediaItem, MediaResult> = {
  key: "media",
  hint: "Search images or videos by keyword",
  contexts: [
    { id: "images", label: "Images" },
    { id: "videos", label: "Videos" },
  ],
  search: async ({ query, signal, context }) => {
    if (context === "videos") {
      return searchVideos(query, signal);
    }
    return searchImages(query, signal);
  },
  // ...
};
```

Without `contexts`, `search` is called with `context` as `undefined` — same as before.

## Refresh existing list items

Set `refreshable: true` when the adapter can re-fetch data for items already in the list (for example, updating package versions). The picker shows a refresh button. On click, the editor calls:

```tsx
adapter.search({ query: "", signal, context: "refresh", items })
```

where `items` is the full current list (`TItem[]`), typed from your adapter. You decide which fields to use for the refresh request. Import the constant from the editor package:

```tsx
import {
  LIST_SEARCH_REFRESH_CONTEXT,
  type ListSearchAdapter,
} from "@qubix-editor/editor/editor";
```

Example:

```tsx
export const npmSearchAdapter: ListSearchAdapter<PackageItem, SearchResult> = {
  key: "npm",
  refreshable: true,
  search: async ({ query, signal, context, items }) => {
    if (context === LIST_SEARCH_REFRESH_CONTEXT) {
      const packages = items ?? [];
      return Promise.all(packages.map((pkg) => fetchPackageByName(pkg.name, signal)));
    }

    return searchNpmRegistry(query, signal);
  },
  // ...
};
```

Returned results are mapped with `mapResultToListItem` and merged into the list by matching `getListItemId`.

## Connect to a field

In the catalog props, reference the adapter key:

```tsx
packages: field.list({
  label: "Packages",
  itemSchema: packageItemSchema,
  searchPicker: {
    adapterKey: "npm",
    title: "Search npm",
    searchPlaceholder: "react, lodash, zod…",
  },
  default: [],
}),
```

When the author adds items via search, the picker calls your adapter's `search` function and stores mapped items via `mapResultToListItem`.

## AbortSignal

The editor passes an `AbortSignal` in `search` params. Cancel in-flight requests when the query changes:

```tsx
search: async ({ query, signal }) => {
  const response = await fetch(url, { signal });
  // ...
},
```

## Reference implementation

See `apps/website/src/features/editorDemo/npmSearchAdapter.ts` for a complete npm registry adapter with size formatting.

## Related

- [Field schema](/guides/field-schema) — `field.list` definition
- [Editor runtime](/guides/editor-runtime) — `listSearchAdapters` param
- [Examples: Recipes](/examples/recipes) — npm search recipe
- [@qubix-editor/editor/editor](/api/editor) — `registerListSearchAdapter` API
