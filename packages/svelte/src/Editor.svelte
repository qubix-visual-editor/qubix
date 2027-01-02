<script lang="ts">
  import { untrack } from "svelte";
  import { EditorHost, launcherText, type Controls } from "@qubix-editor/core/adapter";
  import { useQubixContext } from "./context.js";
  let {
    active,
    defaultActive = false,
    onActiveChange,
    ...controls
  }: Controls & { active?: boolean; defaultActive?: boolean } = $props();
  const canvas = useQubixContext();
  const editor = new EditorHost();
  let host: HTMLDivElement;
  let local = $state(untrack(() => defaultActive));
  let status = $state<"idle" | "loading" | "failed">("idle");
  let attempt = $state(0);
  const enabled = $derived(active ?? local);
  function change(value: boolean) {
    local = value;
    onActiveChange?.(value);
  }
  $effect(() => {
    void attempt;
    if (!enabled) return;
    let current = true;
    status = "loading";
    untrack(() =>
      canvas.connect(
        editor,
        host,
        { ...controls, onActiveChange: change },
        () => import("@qubix-editor/overlay"),
      ),
    ).then(
      () => {
        if (current) status = "idle";
      },
      () => {
        if (current) status = "failed";
      },
    );
    return () => {
      current = false;
      canvas.detach();
      status = "idle";
    };
  });
</script>

<div bind:this={host} style="display:contents"></div>
{#if !enabled || status !== "idle"}
  <button
    type="button"
    data-qubix-launcher=""
    class="qubix-native-launcher"
    data-placement={controls.placement}
    disabled={status === "loading"}
    onclick={() => {
      if (status === "failed") attempt++;
      else change(true);
    }}
  >
    {launcherText(
      status === "loading"
        ? "embedded.loading"
        : status === "failed"
          ? "embedded.retry"
          : "embedded.openEditor",
    )}
  </button>
{/if}
