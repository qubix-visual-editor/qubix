<script setup lang="ts">
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";

const props = defineProps<{ variant?: "collaboration" }>();
const host = ref<HTMLElement | null>(null);
const root = shallowRef<Root | null>(null);

async function mountFlow(el: HTMLElement) {
  if (root.value) return;
  const Flow =
    props.variant === "collaboration"
      ? (await import("./CollaborationFlow")).CollaborationFlow
      : (await import("./ArchitectureFlow")).ArchitectureFlow;
  if (!host.value || root.value) return;
  const r = createRoot(el);
  root.value = r;
  r.render(createElement(Flow));
}

onMounted(() => {
  if (host.value) void mountFlow(host.value);
});

watch(host, (el) => {
  if (el) void mountFlow(el);
});

onBeforeUnmount(() => {
  root.value?.unmount();
  root.value = null;
});
</script>

<template>
  <div ref="host" class="architecture-flow-mount" :data-variant="variant" />
</template>
