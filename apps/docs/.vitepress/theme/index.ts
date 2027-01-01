import DefaultTheme from "vitepress/theme";

import "@fontsource-variable/onest";
import "@fontsource-variable/jetbrains-mono";

import ArchitectureFlowHost from "./ArchitectureFlow/ArchitectureFlowHost.vue";
import Layout from "./Layout.vue";
import "./ArchitectureFlow/architecture-flow.css";
import "./custom.css";

import type { Theme } from "vitepress";

const theme: Theme = {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component("ArchitectureFlow", ArchitectureFlowHost);
  },
};

export default theme;
