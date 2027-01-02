<script lang="ts">
  import { parser } from "#parser";
  import { textView } from "@qubix-editor/core/adapter";
  import { sanitizeRichTextHtml } from "@qubix-editor/core/integration";
  import { useDevice, type SvelteBlockProps } from "../context.js";
  let props: SvelteBlockProps = $props();
  const device = useDevice();
  const view = $derived(textView(props, device()));
  const html = $derived(String(props.content ?? ""));
</script>

<div {...props.rootProps} class="qubix-layout-root">
  <div class="qubix-native-content" data-text-align={view.align} style:color={view.color}>
    <div data-rich-text="" data-variant={view.variant}>
      {@html sanitizeRichTextHtml(html, parser())}
    </div>
  </div>
</div>
