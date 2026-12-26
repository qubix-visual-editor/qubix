# Recipes

Focused integration patterns extracted from the sandbox and website reference apps.

## Hero section with lists and inline editing

From `apps/sandbox/.../HeroSection/`.

**Config** — list field with nested schema:

```tsx
const navItemSchema = createSchemaFromFields({
  label: field.text({ label: "Menu item text", default: "Health" }),
  href: field.link({ label: "Menu item URL", default: { href: "#" } }),
});

export const heroSectionCatalogProps = {
  heading: field.text({ label: "Heading", default: "Clarity You Can Trust" }),
  navItems: field.list({
    label: "Navigation",
    itemSchema: navItemSchema,
    getOptionLabel: (item) => String((item as { label?: string }).label ?? "Link"),
    default: [{ label: "Health", href: { href: "#" } }],
  }),
  image: field.url({
    accept: ["image/*"], label: "Hero image", default: "https://..." }),
} as const;
```

**Component** — inline editing + layout:

```tsx
const rootProps = getQubixRootProps(layout, { type: "docHeroSection" });

return (
  <div {...rootProps} className={styles.root}>
    <h1 data-editable-text="heading">{heading}</h1>
    {navItems.map((item, i) => (
      <a
        key={i}
        data-editable-text={buildListEditableTextPath("navItems", "label", i)}
      >
        {item.label}
      </a>
    ))}
  </div>
);
```

Guides: [Field schema](/guides/field-schema), [Inline text editing](/guides/inline-editing).

---

## Responsive button with device tuple prop

From `apps/sandbox/.../PrimaryButton/`.

**Config** — select field with per-device default:

```tsx
variant: field.select({
  label: "Variant",
  options: [
    { value: "primary", label: "Primary" },
    { value: "secondary", label: "Secondary" },
  ],
  default: ["primary", "secondary"], // [desktop, mobile]
}),
```

**Component**:

```tsx
const device = useDevice();
const variant = getValueForMode(props.variant, device);
```

Guides: [Responsive styling](/guides/responsive-styling).

---

## Responsive grid section

From `apps/sandbox/.../FeatureGridSection/`.

**SCSS**:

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

Guides: [Responsive styling](/guides/responsive-styling), [CSS & SCSS assets](/api/assets).

---

## Tabs slot block

From `apps/website/src/blocks/Tabs/`.

**Catalog**:

```tsx
defineCatalog([
  defineBlock({
    type: "tabs",
    name: "Tabs",
    component: Tabs,
    props: tabsCatalogProps,
    slot: { titlePrefix: "Tab" },
    defaultChildren: (create) => [create("box"), create("box")],
  }),
]);
```

**Component** uses `useRenderQubixNode()` and `useSlotActiveKey()`.

Guides: [Slots & composition](/guides/slots).

---

## npm registry list search

From `apps/website/src/features/editorDemo/npmSearchAdapter.ts`.

**Adapter** (simplified — see source file for size fetching):

```tsx
export const npmSearchAdapter: ListSearchAdapter<NpmPackageItem, NpmSearchResult> = {
  key: "npm",
  hint: "Searches the public npm registry",
  search: async ({ query, signal }) => {
    const res = await fetch(`${NPM_SEARCH_URL}?text=${encodeURIComponent(query)}&size=12`, { signal });
    const data = await res.json();
    return (data.objects ?? []).map(({ package: pkg }) => ({
      name: pkg.name,
      version: pkg.version,
      description: pkg.description ?? "",
    }));
  },
  mapResultToListItem: (result) => ({
    name: result.name,
    version: result.version,
    size: "—",
    description: result.description,
  }),
  getResultTitle: (result) => result.name,
  getResultSubtitle: (result) => result.version,
  getListItemId: (item) => item.name,
};
```

**Wire up**:

```tsx
createEditorFromCatalog({ catalog, listSearchAdapters: [npmSearchAdapter] });
```

**Field**:

```tsx
field.list({ searchPicker: { adapterKey: "npm" }, ... })
```

Guides: [List search adapters](/guides/list-search-adapters).

---

## Publish a saved page

From `apps/website/src/sections/WorkflowShowcase.tsx` pattern.

```tsx
import { createRendererFromCatalog } from "@qubix-editor/editor/runtime";

const { renderPage, validateConfig } = createRendererFromCatalog({ catalog });

const result = validateConfig(savedConfig);
if (result.success) {
  renderPage(result.data, { mode: "desktop", providerData: { products } });
}
```

Guides: [Page runtime](/guides/page-runtime).

---

## Scaffold a new block

```bash
npx @qubix-editor/cli create block FeatureGridSection --style scss
```

Then add the result of `defineBlock` to your `defineCatalog` array.

Guides: [qubix create block](/cli/create-block).

## Related

- [Sandbox walkthrough](/examples/sandbox) — minimal reference app
- [Website demo walkthrough](/examples/website-demo) — live editor on the marketing site
- [Catalog & custom blocks](/guides/catalog) — register recipe blocks
- [Field schema](/guides/field-schema) — list and text field patterns
- [Server-side automation](/guides/server-automation) — update page JSON on the server
