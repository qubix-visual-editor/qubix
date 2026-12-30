import { AppWindow } from "lucide-react";

import { modalContextLabel } from "./modalContextLabel";

export function ModalMark({ title }: { title: string }) {
  return (
    <>
      <AppWindow aria-hidden="true" />
      <span>{modalContextLabel(title)}</span>
    </>
  );
}
