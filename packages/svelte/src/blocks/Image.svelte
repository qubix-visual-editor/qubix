<script lang="ts">
  import { imageView } from "@qubix-editor/core/adapter";
  import { useDevice, type SvelteBlockProps } from "../context.js";
  let props: SvelteBlockProps = $props();
  const device = useDevice();
  const view = $derived(imageView(props, device()));
</script>

{#snippet image()}
  <img
    src={view.src}
    alt=""
    width={view.width}
    height={view.height}
    loading={view.loading === "eager" ? "eager" : "lazy"}
    class="qubix-native-image"
    style:object-fit={view.fit}
  />
{/snippet}
{#if view.src}
  <div {...props.rootProps} class="qubix-layout-root">
    <div class="qubix-layout-container">
      {#if view.href}<a href={view.href} target={view.target} rel="noopener noreferrer"
          >{@render image()}</a
        >{:else}{@render image()}{/if}
    </div>
  </div>
{/if}
