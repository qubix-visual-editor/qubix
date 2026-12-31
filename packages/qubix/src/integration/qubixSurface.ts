import { type DeviceStyles, type DeviceLayout } from "@/validation";

import { QUBIX_LAYOUT_VAR_DEFAULTS, getQubixLayoutStyle } from "./qubixLayout";
import { getQubixStyle } from "./qubixStyles";

type GetQubixRootPropsOptions = {
  styles?: DeviceStyles;
  alignment?: boolean;
  type?: string;
};

export type QubixRootProps = ReturnType<typeof getQubixRootProps>;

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
      ...(options.styles && getQubixStyle(options.styles)),
    },
    ...(alignment && layout?.alignment != null ? { "data-layout": layout.alignment } : {}),
    ...(type != null ? { "data-type": type } : {}),
    "data-qubix-root": true,
  };
}
