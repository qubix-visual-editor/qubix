import { useMemo, type ReactNode } from "react";

import { EditorApiContext, type EditorApiContextValue } from "./editorApiContext";
import { type QubixNode } from "../validation";

export function EditorApiProvider<Block extends QubixNode = QubixNode>({
  persistence,
  children,
  runtime,
}: EditorApiContextValue<Block> & { children?: ReactNode | undefined }) {
  const value = useMemo(
    () => ({
      persistence,
      runtime,
    }),
    [persistence, runtime],
  );

  return (
    <EditorApiContext.Provider value={value as EditorApiContextValue}>
      {children}
    </EditorApiContext.Provider>
  );
}
