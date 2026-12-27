import type { QubixEditorProps } from "@qubix-editor/editor/runtime";

type Api = Parameters<NonNullable<QubixEditorProps["collaboration"]>>[0];

export const Collaboration: (props: {
  api: Api;
  room: string;
  endpoint?: string;
}) => React.ReactNode = () => {
  return null;
};
