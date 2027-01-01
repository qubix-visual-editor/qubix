import {
  prepare,
  type BoundItem,
  type NodesFor,
  type Options,
  type Runtime,
} from "@qubix-editor/core/adapter";

import type { NativeComponent } from "./integration.js";

export * from "./published.js";

export { QubixEditor } from "./editor.js";

export function createQubix<const I extends readonly BoundItem<NativeComponent>[]>(
  options: Options<NativeComponent> & { catalog: I },
): Runtime<NativeComponent, NodesFor<I>> {
  return prepare<NativeComponent, I>(options);
}
