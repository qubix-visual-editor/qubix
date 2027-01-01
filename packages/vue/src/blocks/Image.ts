import { imageView } from "@qubix-editor/core/adapter";
import { h } from "vue";

import { builtin, linkProps } from "./builtin.js";

export const Image = builtin("Image", imageView, (view) => {
  if (!view.src) return null;

  const image = h("img", {
    src: view.src,
    alt: "",
    width: view.width,
    height: view.height,
    loading: view.loading,
    class: "qubix-native-image",
    style: { objectFit: view.fit },
  });

  return h("div", { class: "qubix-layout-container" }, [
    view.href ? h("a", linkProps(view), [image]) : image,
  ]);
});
