import { EditorHost, launcherText, type Controls } from "@qubix-editor/core/adapter";
import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType } from "vue";

import { useQubixContext } from "./renderer.js";

export const Editor = defineComponent({
  props: {
    active: { type: Boolean, default: undefined },
    defaultActive: Boolean,
    draggable: Boolean,
    placement: String as PropType<Controls["placement"]>,
    onSave: Function as PropType<Controls["onSave"]>,
    onPublish: Function as PropType<Controls["onPublish"]>,
    uploadFile: Function as PropType<Controls["uploadFile"]>,
    collaboration: Object as PropType<Controls["collaboration"]>,
  },
  emits: ["activeChange"],
  setup(props, { emit }) {
    const editor = new EditorHost();
    const { canvas } = useQubixContext();
    const host = ref<HTMLElement>();
    const local = ref(props.defaultActive);
    const failed = ref(false);
    const loading = ref(false);

    function change(active: boolean) {
      local.value = active;
      emit("activeChange", active);
    }

    async function update() {
      if (!host.value) return;

      if (!(props.active ?? local.value)) {
        canvas.detach();

        return;
      }

      failed.value = false;
      loading.value = true;

      try {
        await canvas.connect(
          editor,
          host.value,
          { ...props, onActiveChange: change },
          () => import("@qubix-editor/overlay"),
        );
      } catch {
        failed.value = true;
      } finally {
        loading.value = false;
      }
    }

    onMounted(update);
    watch(() => props.active ?? local.value, update, { flush: "post" });
    onBeforeUnmount(() => canvas.detach());

    return () =>
      h("div", { style: { display: "contents" } }, [
        h("div", { ref: host, style: { display: "contents" } }),
        failed.value || loading.value || !(props.active ?? local.value)
          ? h(
              "button",
              {
                type: "button",
                "data-qubix-launcher": "",
                class: "qubix-native-launcher",
                "data-placement": props.placement,
                disabled: loading.value,
                onClick: () => (failed.value ? update() : change(true)),
              },
              launcherText(
                loading.value
                  ? "embedded.loading"
                  : failed.value
                    ? "embedded.retry"
                    : "embedded.openEditor",
              ),
            )
          : null,
      ]);
  },
});
