<script lang="ts">
  import { onMount, setContext, type Snippet } from "svelte";
  import { PageCanvas, type CanvasRuntime, type PageInput } from "@qubix-editor/core/adapter";
  import { getQubixDropParentProps } from "@qubix-editor/core/integration";
  import type { QubixNode } from "@qubix-editor/core/validation";
  import "@qubix-editor/core/styles.css";
  import { key, type BlockComponent } from "./context.js";
  import RenderBlockChildren from "./RenderBlockChildren.svelte";

  let {
    runtime,
    config,
    onChange,
    actions,
    providerData,
    mode,
    children,
  }: PageInput & { runtime: CanvasRuntime<BlockComponent>; children?: Snippet } = $props();
  let root: HTMLDivElement;
  let revision = $state(0);
  const canvas = new PageCanvas<BlockComponent>(
    () => runtime,
    () => ({ config, onChange, actions, providerData, mode }),
    () => revision++,
    () => revision,
  );
  setContext(key, canvas);
  const scope = $derived(canvas.active ? canvas.scope : undefined);
  const page = $derived.by(() => {
    void revision;
    return canvas.page;
  });
  const modalId = $derived(canvas.openedModalId);
  const blocks = $derived(modalId ? canvas.blocks(page.modals[modalId].blocks) : []);
  const Modal = $derived(runtime.options.modalComponent);
  onMount(() => {
    canvas.mount(root);
    return () => canvas.destroy();
  });
  $effect(() => canvas.sync());
</script>

{#snippet container(nodes: QubixNode[], modal?: string)}
  <div
    data-qubix-owner={modal ? canvas.scope : undefined}
    {...scope ? getQubixDropParentProps() : {}}
    data-qubix-drop-root={scope}
    data-qubix-drop-modal={scope ? modal : undefined}
  >
    <RenderBlockChildren children={nodes} root />
  </div>
{/snippet}
<div data-qubix-viewport="" style="min-width:0">
  <div
    bind:this={root}
    data-qubix-container=""
    data-qubix-canvas={scope}
    data-editor-editing={scope ? "" : undefined}
    data-preview-device={scope ? canvas.mode : undefined}
    style="container-type:inline-size;container-name:qubix"
  >
    {@render container(canvas.blocks(page.blocks))}
    {#if modalId && Modal}
      <Modal
        isOpen
        {modalId}
        modals={page.modals}
        {blocks}
        mode={canvas.mode}
        onClose={canvas.closeModal}
      >
        {@render container(blocks, modalId)}
      </Modal>
    {/if}
  </div>
  {@render children?.()}
</div>
