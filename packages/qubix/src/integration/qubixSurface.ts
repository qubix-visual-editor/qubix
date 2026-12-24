import { type DeviceLayout } from "@/validation";

import { QUBIX_LAYOUT_VAR_DEFAULTS, getQubixLayoutStyle } from "./qubixLayout";

type GetQubixRootPropsOptions = {
  alignment?: boolean;
  type?: string;
};

export function getQubixRootProps(
  layout?: DeviceLayout,
  options: GetQubixRootPropsOptions = {},
): {
  style: ReturnType<typeof getQubixLayoutStyle>;
  "data-layout"?: DeviceLayout["alignment"];
  "data-qubix-root": true;
  "data-type"?: string;
} {
  const { alignment = true, type } = options;

  return {
    style: {
      ...QUBIX_LAYOUT_VAR_DEFAULTS,
      ...getQubixLayoutStyle(layout),
    },
    ...(alignment && layout?.alignment != null ? { "data-layout": layout.alignment } : {}),
    ...(type != null ? { "data-type": type } : {}),
    "data-qubix-root": true,
  };
}
