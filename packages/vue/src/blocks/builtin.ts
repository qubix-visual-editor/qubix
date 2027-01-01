import { defineComponent, h, type Component, type PropType, type VNode } from "vue";

import { useDevice } from "../renderer.js";

import type { BlockProps, Device, textView } from "@qubix-editor/core/adapter";
import type { QubixRootProps } from "@qubix-editor/core/integration";

export function builtin<View>(
  name: string,
  resolve: (props: BlockProps, mode: Device) => View,
  render: (view: View, attrs: BlockProps) => VNode | null,
): Component {
  return defineComponent({
    name: "Qubix" + name,
    inheritAttrs: false,
    props: { rootProps: { type: Object as PropType<QubixRootProps>, required: true } },
    setup(props, { attrs }) {
      const device = useDevice();

      return () => {
        const child = render(resolve(attrs, device.value), attrs);
        const root = { ...props.rootProps, class: "qubix-layout-root" };

        return child && h("div", root, [child]);
      };
    },
  });
}

export function linkProps(view: { href?: string; target: string }) {
  return view.href ? { href: view.href, target: view.target, rel: "noopener noreferrer" } : {};
}

export function textContent(view: ReturnType<typeof textView>, child: VNode) {
  return h(
    "div",
    {
      class: "qubix-native-content",
      "data-text-align": view.align,
      style: { color: view.color },
    },
    [child],
  );
}
