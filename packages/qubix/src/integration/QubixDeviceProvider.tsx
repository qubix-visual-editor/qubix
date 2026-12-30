import { QubixDeviceContext, type QubixDevice } from "./deviceContext";

import type { ReactNode } from "react";

export type { QubixDevice } from "./deviceContext";

type QubixDeviceProviderProps = {
  device: QubixDevice;
  children: ReactNode;
};

export function QubixDeviceProvider({ device, children }: QubixDeviceProviderProps) {
  return <QubixDeviceContext.Provider value={device}>{children}</QubixDeviceContext.Provider>;
}
