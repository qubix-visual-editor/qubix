import { createApp, h, shallowRef } from "vue";
import { builtInCatalog, createQubix } from "@qubix-editor/vue/runtime";

import { collaboration, initialPage, uploadFile } from "./shared";

import type { PageConfig } from "@qubix-editor/vue/validation";

const { Page, Editor } = createQubix({ catalog: builtInCatalog });
const page = shallowRef<PageConfig>(initialPage);

createApp({
  render: () =>
    h(
      Page,
      {
        config: page.value,
        "onUpdate:config": (config: PageConfig) => {
          page.value = config;
        },
      },
      () => h(Editor, { collaboration, uploadFile }),
    ),
}).mount("main");
