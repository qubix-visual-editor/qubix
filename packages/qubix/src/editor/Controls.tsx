import { useEditor } from "./useEditor";

import type { EditorControlsProps } from "./types";

export function Controls(props: EditorControlsProps) {
  const { editor } = useEditor(props);

  return editor;
}
