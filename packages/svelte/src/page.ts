import Page from "./Page.svelte";

import type { BlockComponent } from "./context.js";
import type { CanvasRuntime, PageInput } from "@qubix-editor/core/adapter";
import type { Component, Snippet } from "svelte";

export type PageComponent = Component<PageInput & { children?: Snippet }>;

export function makePage(runtime: CanvasRuntime<BlockComponent>): PageComponent {
  // Forward reactive inputs without taking a snapshot during component creation.
  return (internals, props) =>
    Page(internals, {
      runtime,
      get config() {
        return props.config;
      },
      get mode() {
        return props.mode;
      },
      get actions() {
        return props.actions;
      },
      get providerData() {
        return props.providerData;
      },
      get onChange() {
        return props.onChange;
      },
      get children() {
        return props.children;
      },
    });
}
