import { PageCanvas, slotItems } from "@qubix-editor/core/adapter";
import {
  defineComponent,
  h,
  inject,
  computed,
  type Component,
  type InjectionKey,
  type PropType,
  type Ref,
  type VNode,
} from "vue";

import type { QubixNode } from "@qubix-editor/core/validation";

export const context: InjectionKey<{ canvas: PageCanvas<Component>; revision: Ref<number> }> =
  Symbol("qubix");

export function useQubixContext() {
  const state = inject(context);

  if (!state) throw Error("Missing Qubix Page");

  return state;
}

export function useQubixModalRuntime() {
  const { canvas } = useQubixContext();

  return {
    openModal: canvas.openModal,
    closeModal: canvas.closeModal,
    openedModalId: computed(() => canvas.openedModalId),
  };
}

export function useDevice() {
  const { canvas } = useQubixContext();

  return computed(() => canvas.mode);
}

export function renderNode(canvas: PageCanvas<Component>, node: QubixNode, cell = false): VNode {
  const component = canvas.runtime.components.get(node.type);

  if (!component) throw Error("Unknown block " + node.type);

  const props = canvas.props(node);

  return h(
    "div",
    {
      key: node.id,
      style: { display: "contents" },
      "data-qubix-node-id": node.id,
      "data-qubix-node-scope": canvas.active ? canvas.scope : undefined,
      "data-overlay-max-width": props.layout.maxWidth,
      "data-overlay-alignment": props.layout.alignment,
      "data-qubix-drop-cell": cell && canvas.active ? "" : undefined,
    },
    [
      h(component, props, {
        default: () => node.children?.map((child) => renderNode(canvas, child)),
      }),
    ],
  );
}

export function useSlotItems(children: () => QubixNode[], prefix?: string) {
  const { canvas } = useQubixContext();

  return computed(() =>
    slotItems(children(), prefix).map((item) => ({
      ...item,
      content: renderNode(canvas, item.node),
    })),
  );
}

export const RenderBlockChildren = defineComponent({
  props: { children: Array as PropType<QubixNode[]>, dropCells: Boolean, row: Boolean },
  setup(props) {
    const { canvas } = useQubixContext();

    return () =>
      props.children?.map((node) => {
        const child = renderNode(canvas, node);

        if (!props.dropCells) return child;

        return h(
          "div",
          {
            key: node.id,
            "data-qubix-drop-cell": "",
            style: { flex: props.row ? canvas.rowFlex(node) : undefined },
          },
          [child],
        );
      });
  },
});
