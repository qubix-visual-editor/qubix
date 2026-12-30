import { createContext } from "react";

export type QubixDevice = "mobile" | "desktop";

export const QubixDeviceContext = createContext<QubixDevice | null>(null);
