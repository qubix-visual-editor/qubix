::: code-group

```tsx [React]
import { builtInCatalog, createQubix } from "@qubix-editor/react/runtime";

const qubix = createQubix({ catalog: builtInCatalog });
const result = qubix.validateConfig({
  blocks: [{ id: "welcome", type: "text", props: { text: "Hello!" }, layout: {} }],
});
if (!result.success) throw result.error;
const page = result.data;

export default function PublishedPage() {
  return <qubix.Page config={page} />;
}
```

```vue [Vue]
<script setup lang="ts">
import { builtInCatalog, createQubix } from "@qubix-editor/vue/runtime";

const qubix = createQubix({ catalog: builtInCatalog });
const result = qubix.validateConfig({
  blocks: [{ id: "welcome", type: "text", props: { text: "Hello!" }, layout: {} }],
});
if (!result.success) throw result.error;
const page = result.data;

const { Page } = qubix;
</script>

<template>
  <Page :config="page" />
</template>
```

```svelte [Svelte]
<script lang="ts">
  import { builtInCatalog, createQubix } from "@qubix-editor/svelte/runtime";

  const runtime = createQubix({ catalog: builtInCatalog });
  const result = runtime.validateConfig({
    blocks: [{ id: "welcome", type: "text", props: { text: "Hello!" }, layout: {} }],
  });
  if (!result.success) throw result.error;
</script>

<runtime.Page config={result.data} />
```

```ts [Angular]
import { Component } from "@angular/core";
import { builtInCatalog, createQubix, QubixPage } from "@qubix-editor/angular/runtime";

const qubix = createQubix({ catalog: builtInCatalog });
const result = qubix.validateConfig({
  blocks: [{ id: "welcome", type: "text", props: { text: "Hello!" }, layout: {} }],
});
if (!result.success) throw result.error;
const page = result.data;

@Component({
  selector: "app-published-page",
  standalone: true,
  imports: [QubixPage],
  template: '<qubix-page [runtime]="runtime" [config]="config" />',
})
export class PublishedPage {
  readonly runtime = qubix;
  readonly config = page;
}
```

:::
