import { createApp, h, shallowRef, Teleport } from "vue";

import {
  createQubix,
  defineBlock,
  builtInCatalog,
  mergeQubixNodeCatalogs,
} from "@qubix-editor/vue/runtime";
import { field } from "@qubix-editor/vue/schema";

import { documentFor, actions, persistence } from "./page.js";

const Hero = {
  inheritAttrs: false,
  props: ["title", "rootProps"],
  render() {
    return h("section", this.rootProps, [
      h("a", { href: this.title === "Buy" ? "action://addToCart" : "modal://details" }, [
        h("span", this.title),
      ]),
    ]);
  },
};
const modalComponent = {
  inheritAttrs: false,
  props: ["onClose"],
  render() {
    return h(Teleport, { to: "body" }, [
      h("aside", [this.$slots.default(), h("button", { onClick: this.onClose }, "Close")]),
    ]);
  },
};
const hero = defineBlock({
  type: "hero",
  name: "Hero",
  props: { title: field.text({ label: "Title", default: "Open" }) },
  component: Hero,
});
const runtime = createQubix({
  catalog: mergeQubixNodeCatalogs(builtInCatalog, [hero]),
  modalComponent,
});
const draft = shallowRef(documentFor(runtime));

createApp({
  render() {
    return h(
      runtime.Page,
      { config: draft.value, "onUpdate:config": (value) => (draft.value = value), actions },
      { default: () => h(runtime.Editor, persistence) },
    );
  },
}).mount("main");
