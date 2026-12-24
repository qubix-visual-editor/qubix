import { createContext, type ReactNode } from "react";

export type QubixDevice = "mobile" | "desktop";

export const QubixDeviceContext = createContext<QubixDevice | null>(null);

type QubixDeviceProviderProps = {
  device: QubixDevice;
  children: ReactNode;
};

export function QubixDeviceProvider({ device, children }: QubixDeviceProviderProps) {
  return <QubixDeviceContext.Provider value={device}>{children}</QubixDeviceContext.Provider>;
}
