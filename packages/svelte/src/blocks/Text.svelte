<script lang="ts">
  import { textView } from "@qubix-editor/core/adapter";
  import { useDevice, type SvelteBlockProps } from "../context.js";
  let props: SvelteBlockProps = $props();
  const device = useDevice();
  const view = $derived(textView(props, device()));
</script>

<div {...props.rootProps} class="qubix-layout-root">
  <div class="qubix-native-content" data-text-align={view.align} style:color={view.color}>
    <p data-text="" data-editable-text="text" data-variant={view.variant}>
      {String(props.text ?? "")}
    </p>
  </div>
</div>
