<script setup lang="ts">
import { computed } from "vue";
import { useData, withBase } from "vitepress";
import DefaultTheme, { type DefaultTheme as Theme } from "vitepress/theme";

import { useFrameworkTabs } from "./useFrameworkTabs";

useFrameworkTabs();

const { Layout } = DefaultTheme;

const DEMO_URL = "https://qubix-editor.dev/";
const { page, theme } = useData<{ sidebar: Theme.SidebarItem[] }>();
const section = computed(() => {
  const path =
    "/" +
    page.value.relativePath
      .replace(/^(index|overview\/introduction)\.md$/, "")
      .replace(/\.md$/, "");
  return theme.value.sidebar.find((group) => group.items?.some((item) => item.link === path));
});
</script>

<template>
  <Layout>
    <template #doc-before>
      <nav v-if="section" class="doc-path" aria-label="Breadcrumb">
        <a :href="withBase('/')">Docs</a>
        <span aria-hidden="true">/</span>
        {{ section.text }}
      </nav>
    </template>

    <template #nav-bar-title-after>
      <span class="nav-title-divider" aria-hidden="true" />
      <span class="nav-title-subtitle">Docs</span>
    </template>

    <template #nav-bar-content-after>
      <a class="nav-cta" :href="DEMO_URL" target="_blank" rel="noopener noreferrer">
        Try Qubix ↗
      </a>
    </template>

    <template #nav-screen-content-after>
      <div class="nav-screen-cta">
        <a
          class="nav-cta nav-cta--screen"
          :href="DEMO_URL"
          target="_blank"
          rel="noopener noreferrer"
        >
          Try Qubix ↗
        </a>
      </div>
    </template>
  </Layout>
</template>
