import {
  prepare,
  type BoundItem,
  type NodesFor,
  type Options,
  type Runtime,
} from "@qubix-editor/core/adapter";

import { Editor } from "./editor.js";
import { makePage } from "./page.js";

import type { BlockComponent as Component } from "./context.js";

export * from "./published.js";

export function createQubix<const I extends readonly BoundItem<Component>[]>(
  options: Options<Component> & { catalog: I },
): Runtime<Component, NodesFor<I>> & { Page: ReturnType<typeof makePage>; Editor: typeof Editor } {
  const runtime = prepare<Component, I>(options);

  return { ...runtime, Page: makePage(runtime), Editor };
}
