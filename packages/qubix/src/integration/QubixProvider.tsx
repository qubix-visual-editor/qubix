import {
  useCallback,
  useMemo,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";

import { captureRuntimeLinkClickFromEvent, type RuntimeNodeResolver } from "./modalLinkClick";
import {
  QubixContext,
  type QubixContextValue,
  type QubixContextData,
  type RenderQubixNodeFn,
} from "./qubixContext";

export type CanvasProps = {
  "data-qubix-canvas": string;
  "data-editor-editing": "";
  "data-preview-device"?: QubixContextValue["device"];
  style: CSSProperties;
};

type QubixProviderProps<TData extends QubixContextData = QubixContextData> = {
  data: TData;
  canvasProps?: CanvasProps;
  children: ReactNode;
  device?: QubixContextValue["device"];
  previewEnabled?: boolean;
  selectFrame?: (frameId: string) => void;
  renderQubixNode?: RenderQubixNodeFn;
  resolveNodeById?: RuntimeNodeResolver;
  openedModalId?: string | null;
  openModal?: (modalId: string) => void;
  closeModal?: () => void;
};

export function QubixProvider<TData extends QubixContextData = QubixContextData>({
  data,
  canvasProps,
  device,
  children,
  previewEnabled = true,
  selectFrame,
  renderQubixNode,
  resolveNodeById,
  openedModalId: openedModalIdProp,
  openModal: openModalProp,
  closeModal: closeModalProp,
}: QubixProviderProps<TData>) {
  const [uncontrolledModalId, setUncontrolledModalId] = useState<string | null>(null);
  const isControlled = openedModalIdProp !== undefined;
  const openedModalId = isControlled ? openedModalIdProp : uncontrolledModalId;
  const openModal = useCallback(
    (modalId: string) => {
      if (openModalProp) {
        openModalProp(modalId);
        return;
      }

      setUncontrolledModalId(modalId);
    },
    [openModalProp],
  );
  const closeModal = useCallback(() => {
    if (closeModalProp) {
      closeModalProp();
      return;
    }

    setUncontrolledModalId(null);
  }, [closeModalProp]);

  const handleClickCapture = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      captureRuntimeLinkClickFromEvent(event, {
        openModal,
        actions: data.actions,
        previewEnabled,
        resolveNodeById,
      });
    },
    [data.actions, openModal, previewEnabled, resolveNodeById],
  );

  const value = useMemo<QubixContextValue<TData>>(
    () => ({
      data,
      device,
      previewEnabled,
      openedModalId,
      openModal,
      closeModal,
      selectFrame,
      renderQubixNode,
    }),
    [
      data,
      device,
      previewEnabled,
      openedModalId,
      openModal,
      closeModal,
      selectFrame,
      renderQubixNode,
    ],
  );

  return (
    <QubixContext.Provider value={value as QubixContextValue<QubixContextData>}>
      <div style={{ display: "contents" }} {...canvasProps} onClickCapture={handleClickCapture}>
        {children}
      </div>
    </QubixContext.Provider>
  );
}
