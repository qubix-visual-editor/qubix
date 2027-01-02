<script lang="ts">
  import type { QubixNode } from "@qubix-editor/core/validation";
  import { useQubixContext, css } from "./context.js";
  import RenderBlockChildren from "./RenderBlockChildren.svelte";
  let { node, root }: { node: QubixNode; root: boolean } = $props();
  const canvas = useQubixContext();
  const Block = $derived.by(() => {
    const block = canvas.runtime.components.get(node.type);
    if (!block) throw Error("Unknown block " + node.type);
    return block;
  });
  const attrs = $derived(canvas.props(node));
  const rootProps = $derived({ ...attrs.rootProps, style: css(attrs.rootProps.style) });
</script>

<div
  style="display:contents"
  data-qubix-node-id={node.id}
  data-qubix-node-scope={canvas.active ? canvas.scope : undefined}
  data-overlay-max-width={attrs.layout.maxWidth}
  data-overlay-alignment={attrs.layout.alignment}
  data-qubix-drop-cell={root && canvas.active ? "" : undefined}
>
  <Block {...attrs} {rootProps}>
    {#snippet renderChildren()}<RenderBlockChildren children={node.children} />{/snippet}
  </Block>
</div>
