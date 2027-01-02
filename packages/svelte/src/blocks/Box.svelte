<script lang="ts">
  import { boxView } from "@qubix-editor/core/adapter";
  import { getQubixDropParentProps } from "@qubix-editor/core/integration";
  import { useDevice, css, type SvelteBlockProps } from "../context.js";
  import RenderBlockChildren from "../RenderBlockChildren.svelte";
  let props: SvelteBlockProps = $props();
  const device = useDevice();
  const view = $derived(boxView(props, device()));
</script>

<div {...props.rootProps} class="qubix-layout-root">
  <svelte:element
    this={view.href ? "a" : "div"}
    {...view.href ? { href: view.href, target: view.target, rel: "noopener noreferrer" } : {}}
    {...getQubixDropParentProps(view.direction, { reverse: view.reverse })}
    class="qubix-layout-container"
    style={css(view.boxStyle)}
  >
    <RenderBlockChildren children={props.children} dropCells row={view.row} />
  </svelte:element>
</div>
