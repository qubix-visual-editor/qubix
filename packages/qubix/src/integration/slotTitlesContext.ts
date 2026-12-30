import { createContext } from "react";

export const SlotTitlesContext = createContext<ReadonlyMap<string, string>>(new Map());
