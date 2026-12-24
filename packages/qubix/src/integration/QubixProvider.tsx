import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";

import { captureRuntimeLinkClickFromEvent, type RuntimeNodeResolver } from "./modalLinkClick";
import {
  QUBIX_CONTAINER_ATTR,
  QUBIX_CONTAINER_NAME,
  QUBIX_VIEWPORT_ATTR,
  type CanvasPreview,
} from "./qubixContainer";
import {
  QubixContext,
  type QubixContextValue,
  type QubixContextData,
  type RenderQubixNodeFn,
} from "./qubixContext";
import { useQubixCanvasLayout } from "./useQubixCanvasLayout";

export type CanvasProps = {
  "data-qubix-canvas": string;
  "data-editor-editing": "";
  "data-preview-device"?: QubixContextValue["device"];
  style?: CSSProperties;
};

type QubixProviderProps<TData extends QubixContextData = QubixContextData> = {
  data: TData;
  canvasProps?: CanvasProps;
  children: ReactNode;
  device?: QubixContextValue["device"];
  preview?: CanvasPreview;
  previewEnabled?: boolean;
  selectFrame?: (frameId: string) => void;
  renderQubixNode?: RenderQubixNodeFn;
  resolveNodeById?: RuntimeNodeResolver;
  openedModalId?: string | null;
  openModal?: (modalId: string) => void;
  closeModal?: () => void;
  onDeviceChange?: (device: NonNullable<QubixContextValue["device"]>) => void;
};

export function QubixProvider<TData extends QubixContextData = QubixContextData>({
  data,
  canvasProps,
  device,
  preview,
  children,
  previewEnabled = true,
  selectFrame,
  renderQubixNode,
  resolveNodeById,
  openedModalId: openedModalIdProp,
  openModal: openModalProp,
  closeModal: closeModalProp,
  onDeviceChange,
}: QubixProviderProps<TData>) {
  const [uncontrolledModalId, setUncontrolledModalId] = useState<string | null>(null);
  const isControlled = openedModalIdProp !== undefined;
  const openedModalId = isControlled ? openedModalIdProp : uncontrolledModalId;
  const viewportRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fallbackDevice = device ?? "desktop";
  const reportedDevice = useRef(fallbackDevice);
  const { layout, contentHeight } = useQubixCanvasLayout({
    viewportRef,
    containerRef,
    preview,
    fallbackDevice,
  });
  const resolvedDevice =
    layout.availableWidth > 0 || layout.canvasWidth > 0 ? layout.device : fallbackDevice;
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

  useLayoutEffect(() => {
    if (reportedDevice.current === resolvedDevice) {
      return;
    }

    reportedDevice.current = resolvedDevice;
    onDeviceChange?.(resolvedDevice);
  }, [onDeviceChange, resolvedDevice]);

  const value = useMemo<QubixContextValue<TData>>(
    () => ({
      data,
      device: resolvedDevice,
      previewEnabled,
      openedModalId,
      openModal,
      closeModal,
      selectFrame,
      renderQubixNode,
    }),
    [
      data,
      resolvedDevice,
      previewEnabled,
      openedModalId,
      openModal,
      closeModal,
      selectFrame,
      renderQubixNode,
    ],
  );

  const scaled = layout.scale < 1;
  const viewportStyle: CSSProperties = {
    width: "100%",
    minWidth: 0,
    ...(scaled
      ? {
          height: contentHeight * layout.scale,
          overflow: "hidden",
        }
      : null),
  };
  const canvasStyle: CSSProperties = {
    display: "block",
    width: preview ? layout.canvasWidth || (preview === "mobile" ? 390 : "100%") : "100%",
    minWidth: 0,
    boxSizing: "border-box",
    containerType: "inline-size",
    containerName: QUBIX_CONTAINER_NAME,
    ...(preview === "mobile" ? { maxWidth: 390, marginInline: "auto" } : null),
    ...(scaled
      ? {
          transform: `scale(${layout.scale})`,
          transformOrigin: "top left",
        }
      : null),
    ...canvasProps?.style,
  };

  return (
    <QubixContext.Provider value={value as QubixContextValue<QubixContextData>}>
      <div ref={viewportRef} {...{ [QUBIX_VIEWPORT_ATTR]: "" }} style={viewportStyle}>
        <div
          ref={containerRef}
          {...{ [QUBIX_CONTAINER_ATTR]: "" }}
          {...canvasProps}
          style={canvasStyle}
          onClickCapture={handleClickCapture}
        >
          {children}
        </div>
      </div>
    </QubixContext.Provider>
  );
}
