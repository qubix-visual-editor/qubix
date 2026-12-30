import { t } from "@qubix-editor/locale";

// Keep project-defined display names, including overrides of the standard blocks.
export function blockLabel(type: string, name: string) {
  if (type === "box" && name === "Box") return t("phone.box");

  if (type === "text" && name === "Text") return t("phone.plain");

  if (type === "richText" && name === "Rich text") return t("phone.rich");

  if (type === "image" && name === "Image") return t("phone.image");

  return name;
}
