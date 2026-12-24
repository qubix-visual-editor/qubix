import { useCallback, useMemo, useState, type MouseEvent, type ReactNode } from "react";

import { captureRuntimeLinkClickFromEvent, type RuntimeNodeResolver } from "./modalLinkClick";
import {
  QubixContext,
  type QubixContextValue,
  type QubixContextData,
  type RenderQubixNodeFn,
} from "./qubixContext";

type QubixProviderProps<TData extends QubixContextData = QubixContextData> = {
  data: TData;
  children: ReactNode;
  device?: QubixContextValue["device"];
  previewEnabled?: boolean;
  selectFrame?: (frameId: string) => void;
  renderQubixNode?: RenderQubixNodeFn;
  resolveNodeById?: RuntimeNodeResolver;
};

export function QubixProvider<TData extends QubixContextData = QubixContextData>({
  data,
  device,
  children,
  previewEnabled = true,
  selectFrame,
  renderQubixNode,
  resolveNodeById,
}: QubixProviderProps<TData>) {
  const [openedModalId, setOpenedModalId] = useState<string | null>(null);

  const handleClickCapture = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      captureRuntimeLinkClickFromEvent(event, {
        openModal: setOpenedModalId,
        actions: data.actions,
        previewEnabled,
        resolveNodeById,
      });
    },
    [data.actions, previewEnabled, resolveNodeById],
  );

  const value = useMemo<QubixContextValue<TData>>(
    () => ({
      data,
      device,
      previewEnabled,
      openedModalId,
      openModal: (modalId: string) => setOpenedModalId(modalId),
      closeModal: () => setOpenedModalId(null),
      selectFrame,
      renderQubixNode,
    }),
    [data, device, previewEnabled, openedModalId, selectFrame, renderQubixNode],
  );

  return (
    <QubixContext.Provider value={value as QubixContextValue<QubixContextData>}>
      <div style={{ display: "contents" }} onClickCapture={handleClickCapture}>
        {children}
      </div>
    </QubixContext.Provider>
  );
}
