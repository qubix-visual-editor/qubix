import { createContext } from "react";

import type { EmbeddedEnvironment } from "../../provider/context";

export const StyleEnvironment = createContext<EmbeddedEnvironment | null>(null);
