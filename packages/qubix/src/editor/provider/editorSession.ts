import { createContext, useContext } from "react";

import type { Session } from "../api/useSession";

export const EditorSessionContext = createContext<Session | null>(null);

export function useEditorSession(): Session {
  const session = useContext(EditorSessionContext);

  if (!session) {
    throw new Error("useEditorSession requires an EditorSessionContext provider");
  }

  return session;
}
