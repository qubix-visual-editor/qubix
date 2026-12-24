import { type ReactNode } from "react";

import { type QubixNode } from "@/validation";

import { renderBlockChildren } from "./slotChildren";
import { useDevice, useRenderQubixNode } from "./useQubix";

type RenderBlockChildrenProps = {
  children?: ReactNode | ReactNode[] | QubixNode[];
  /** Optional per-child transform after render (layout wrappers, keys, etc.) */
  mapChild?: (child: ReactNode, index: number) => ReactNode;
};

export function RenderBlockChildren({ children, mapChild }: RenderBlockChildrenProps) {
  const device = useDevice();
  const renderQubixNode = useRenderQubixNode();
  const rendered = renderBlockChildren({ children, renderQubixNode, device });

  return mapChild ? rendered.map(mapChild) : rendered;
}
