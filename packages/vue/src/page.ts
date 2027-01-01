import {
  PageCanvas,
  type CanvasRuntime,
  type Actions,
  type Device,
} from "@qubix-editor/core/adapter";
import { getQubixDropParentProps } from "@qubix-editor/core/integration";
import {
  defineComponent,
  h,
  provide,
  ref,
  toRaw,
  onMounted,
  onBeforeUnmount,
  onUpdated,
  type Component,
  type PropType,
} from "vue";

import { context, renderNode } from "./integration.js";

import type { PageConfig, QubixNode } from "@qubix-editor/core/validation";
import "@qubix-editor/core/styles.css";

export function makePage(runtime: CanvasRuntime<Component>) {
  const options = runtime.options;

  return defineComponent({
    props: {
      config: { type: Object as PropType<PageConfig>, required: true },
      mode: String as PropType<Device>,
      actions: Object as PropType<Actions>,
      providerData: Object as PropType<Record<string, unknown>>,
    },
    emits: ["update:config"],
    setup(props, { emit, slots }) {
      const revision = ref(0);
      const root = ref<HTMLElement>();
      const canvas = new PageCanvas<Component>(
        () => runtime,
        () => ({
          ...props,
          config: toRaw(props.config),
          onChange: (page) => emit("update:config", page),
        }),
        () => revision.value++,
        () => revision.value,
      );

      provide(context, { canvas, revision });
      onMounted(() => canvas.mount(root.value!));
      onUpdated(() => canvas.sync());
      onBeforeUnmount(() => canvas.destroy());

      return () => {
        const page = canvas.page;
        const scope = canvas.active ? canvas.scope : undefined;
        const modalId = canvas.openedModalId;

        const container = (nodes: QubixNode[], modal?: string) =>
          h(
            "div",
            {
              "data-qubix-owner": modal ? canvas.scope : undefined,
              ...(scope ? getQubixDropParentProps() : {}),
              "data-qubix-drop-root": scope,
              "data-qubix-drop-modal": scope ? modal : undefined,
            },
            nodes.map((n) => renderNode(canvas, n, true)),
          );
        const blocks = modalId ? canvas.blocks(page.modals[modalId].blocks) : [];

        return h("div", { "data-qubix-viewport": "", style: { minWidth: 0 } }, [
          h(
            "div",
            {
              ref: root,
              "data-qubix-container": "",
              "data-qubix-canvas": scope,
              "data-editor-editing": scope ? "" : undefined,
              "data-preview-device": scope ? canvas.mode : undefined,
              style: { containerType: "inline-size", containerName: "qubix" },
            },
            [
              container(canvas.blocks(page.blocks)),
              modalId && options.modalComponent
                ? h(
                    options.modalComponent,
                    {
                      isOpen: true,
                      modalId,
                      modals: page.modals,
                      blocks,
                      mode: canvas.mode,
                      onClose: canvas.closeModal,
                    },
                    { default: () => container(blocks, modalId) },
                  )
                : null,
            ],
          ),
          slots.default?.(),
        ]);
      };
    },
  });
}
