<script lang="ts">
  import type { QubixNode } from "@qubix-editor/core/validation";
  import { useQubixContext } from "./context.js";
  import Node from "./Node.svelte";
  let {
    children = [],
    dropCells = false,
    row = false,
    root = false,
  }: { children?: QubixNode[]; dropCells?: boolean; row?: boolean; root?: boolean } = $props();
  const canvas = useQubixContext();
</script>

{#each children as node (node.id)}
  {#if dropCells}
    <div data-qubix-drop-cell="" style:flex={row ? canvas.rowFlex(node) : undefined}>
      <Node {node} {root} />
    </div>
  {:else}
    <Node {node} {root} />
  {/if}
{/each}
