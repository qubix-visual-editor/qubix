import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";

import "@fontsource-variable/onest";
import "@fontsource-variable/jetbrains-mono";

import ArchitectureFlowHost from "./ArchitectureFlow/ArchitectureFlowHost.vue";
import Layout from "./Layout.vue";
import "./ArchitectureFlow/architecture-flow.css";
import "./custom.css";

const theme: Theme = {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component("ArchitectureFlow", ArchitectureFlowHost);
  },
};

export default theme;
