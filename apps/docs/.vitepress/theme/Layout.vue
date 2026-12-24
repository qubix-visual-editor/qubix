<script setup lang="ts">
import DefaultTheme from "vitepress/theme";

const { Layout } = DefaultTheme;

const DEMO_URL = "https://qubix-editor.dev/demo";
</script>

<template>
  <Layout>
    <template #nav-bar-title-after>
      <span class="nav-title-divider" aria-hidden="true" />
      <span class="nav-title-subtitle">Docs</span>
    </template>

    <template #nav-bar-content-after>
      <a class="nav-cta" :href="DEMO_URL" target="_blank" rel="noopener noreferrer">
        Open demo
      </a>
    </template>

    <template #nav-screen-content-after>
      <div class="nav-screen-cta">
        <a class="nav-cta nav-cta--screen" :href="DEMO_URL" target="_blank" rel="noopener noreferrer">
          Open demo
        </a>
      </div>
    </template>
  </Layout>
</template>
