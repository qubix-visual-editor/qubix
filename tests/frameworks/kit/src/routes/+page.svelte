<script lang="ts">
  import { createRendererFromCatalog, defineBlock } from "@qubix-editor/svelte/renderer";
  import Hero from "../blocks/Hero/Hero.svelte";
  import { heroCatalogProps } from "../blocks/Hero/Hero.config";

  const hero = defineBlock({
    type: "hero",
    name: "Hero",
    props: heroCatalogProps,
    component: Hero,
  });
  const renderer = createRendererFromCatalog({ catalog: [hero] });
  const result = renderer.validateConfig({
    blocks: [
      {
        id: "demo",
        type: "hero",
        props: { heading: "Generated hero", description: "Generated description" },
        layout: {},
      },
    ],
  });
  if (!result.success) throw result.error;
  const page = renderer.renderPage(result.data);
</script>

<page.component {...page.props} />
