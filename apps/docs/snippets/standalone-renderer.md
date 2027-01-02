Create the renderer once per catalog. Call `validateConfig` on each saved document and pass the validated result to `renderPage`. Replace the sample JSON with your own page.

::: code-group

<<< @/snippets/PublishedPage.tsx [React]

```ts [Vue]
import { defineComponent } from "vue";
import { builtInCatalog, createRendererFromCatalog } from "@qubix-editor/vue/renderer";

const { validateConfig, renderPage } = createRendererFromCatalog({ catalog: builtInCatalog });

export default defineComponent({
  setup() {
    const result = validateConfig({
      blocks: [{ id: "welcome", type: "text", props: { text: "Hello!" }, layout: {} }],
    });
    if (!result.success) throw result.error;

    return () => renderPage(result.data);
  },
});
```

```svelte [Svelte]
<script lang="ts">
  import { builtInCatalog, createRendererFromCatalog } from "@qubix-editor/svelte/renderer";

  const runtime = createRendererFromCatalog({ catalog: builtInCatalog });
  const result = runtime.validateConfig({
    blocks: [{ id: "welcome", type: "text", props: { text: "Hello!" }, layout: {} }],
  });
  if (!result.success) throw result.error;
  const page = runtime.renderPage(result.data);
</script>

<page.component {...page.props} />
```

```ts [Angular]
import { NgComponentOutlet } from "@angular/common";
import { Component } from "@angular/core";
import { builtInCatalog, createRendererFromCatalog } from "@qubix-editor/angular/renderer";

const { validateConfig, renderPage } = createRendererFromCatalog({ catalog: builtInCatalog });
const result = validateConfig({
  blocks: [{ id: "welcome", type: "text", props: { text: "Hello!" }, layout: {} }],
});
if (!result.success) throw result.error;
const page = renderPage(result.data);

@Component({
  selector: "app-published-page",
  standalone: true,
  imports: [NgComponentOutlet],
  template: '<ng-container *ngComponentOutlet="page.component; inputs: page.inputs" />',
})
export class PublishedPage {
  readonly page = page;
}
```

:::
