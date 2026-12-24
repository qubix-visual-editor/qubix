import { useDevice, type QubixDevice } from "@qubix-editor/editor/integration";

export type LayoutMode = QubixDevice;

export function useLayoutMode(): LayoutMode {
  return useDevice();
}
