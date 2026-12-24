import { useContext } from "react";

import { QubixContext, type QubixContextValue, type QubixContextData } from "./qubixContext";
import { QubixDeviceContext } from "./QubixDeviceProvider";

export function useQubixContext<TData extends QubixContextData = QubixContextData>() {
  const context = useContext(QubixContext) as QubixContextValue<TData> | null;

  if (!context) {
    throw new Error("useQubixContext must be used inside QubixProvider");
  }

  return context;
}

export function useDevice() {
  const scopedDevice = useContext(QubixDeviceContext);
  const context = useQubixContext();

  return scopedDevice ?? context.device ?? "desktop";
}

export function useQubixModalRuntime() {
  const context = useQubixContext();

  return {
    openedModalId: context.openedModalId,
    openModal: context.openModal,
    closeModal: context.closeModal,
    previewEnabled: context.previewEnabled,
  };
}

export function useRenderQubixNode() {
  const context = useQubixContext();

  if (!context.renderQubixNode) {
    throw new Error("useRenderQubixNode must be used inside QubixProvider with renderQubixNode");
  }

  return context.renderQubixNode;
}
