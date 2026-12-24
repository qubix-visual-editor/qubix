import { memo } from "react";

import { BoxCell, useRenderQubixNode } from "@/integration";
import { type QubixNode, type DeviceLayout } from "@/validation";

import { usePreviewDeviceMode } from "../PreviewArea/PreviewFlowCanvas/PreviewDeviceContext";

import { ChildBlockFrame } from "./ChildBlockFrame";

type GroupChildRendererProps = {
  block: QubixNode;
  boxLayoutAlignment?: DeviceLayout["alignment"];
  wrapWithBoxCell?: boolean;
};

export const GroupChildRenderer = memo(
  function GroupChildRenderer({
    block,
    boxLayoutAlignment,
    wrapWithBoxCell = false,
  }: GroupChildRendererProps) {
    const qubixMode = usePreviewDeviceMode();
    const renderQubixNode = useRenderQubixNode();
    const childComponent = renderQubixNode(block, {
      mode: qubixMode,
    });

    const content = wrapWithBoxCell ? (
      <BoxCell layoutAlignment={boxLayoutAlignment}>{childComponent}</BoxCell>
    ) : (
      childComponent
    );

    return <ChildBlockFrame block={block}>{content}</ChildBlockFrame>;
  },
  (prev, next) =>
    prev.block === next.block &&
    prev.wrapWithBoxCell === next.wrapWithBoxCell &&
    prev.boxLayoutAlignment === next.boxLayoutAlignment,
);
