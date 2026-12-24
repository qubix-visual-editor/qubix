import { Dropdown } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { type Node, type NodeProps } from "@xyflow/react";
import clsx from "clsx";
import { useUnit } from "effector-react";
import { Check, ChevronDown, GripVertical, Monitor, Smartphone } from "lucide-react";
import { memo, useCallback, type Key, type MouseEvent } from "react";

import {
  $activeModalId,
  $mode,
  $pageConfig,
  getDeviceModeLabel,
  getModalWidth,
  modeChanged,
  type Mode,
} from "../../../models";
import { PreviewBlocksContent } from "../../PreviewBlocksContent";
import { usePreviewCanvasData } from "../PreviewCanvasDataContext";
import { PreviewViewport } from "../PreviewDeviceContext";
import { usePreviewWidth } from "../PreviewWidthContext";
import {
  getModalPreviewContentWidth,
  getModalPreviewShellWidth,
  getPreviewWidthLabel,
  getPreviewWidthOptions,
} from "../previewWidthOptions";
import { getPreviewNodeShellStyle, getPreviewNodeWidthStyle } from "../previewWidthStyles";

import styles from "./styles.module.scss";

const MODE_ICONS = {
  mobile: Smartphone,
  desktop: Monitor,
} as const satisfies Record<Mode, typeof Monitor>;

export type PreviewPageNodeData = {
  mode: Mode;
};

type PreviewPageNodeType = Node<PreviewPageNodeData, "previewPage">;

type WidthMenuRowProps = {
  label: string;
  showCheck?: boolean;
};

function WidthMenuRow({ label, showCheck = false }: WidthMenuRowProps) {
  return (
    <div className={styles.widthMenuRow}>
      <span className={styles.checkSlot}>
        {showCheck ? <Check className={styles.checkIcon} aria-hidden="true" /> : null}
      </span>
      <span className={styles.menuLabel}>{label}</span>
    </div>
  );
}

export const PreviewPageNode = memo(function PreviewPageNode({
  data,
}: NodeProps<PreviewPageNodeType>) {
  const { blocks, previewEnabled } = usePreviewCanvasData();
  const { previewWidths, changePreviewWidth } = usePreviewWidth();
  const [mode, changeMode, activeModalId, pageConfig] = useUnit([
    $mode,
    modeChanged,
    $activeModalId,
    $pageConfig,
  ]);
  const isModalContext = activeModalId != null;
  const modalWidth = isModalContext ? getModalWidth(pageConfig, activeModalId) : null;
  const width =
    isModalContext && modalWidth != null
      ? getModalPreviewContentWidth(data.mode, modalWidth)
      : previewWidths[data.mode];
  const widthLabel = isModalContext
    ? t("properties.modalWidthPx", { width })
    : getPreviewWidthLabel(data.mode, width);
  const deviceLabel = getDeviceModeLabel(data.mode);
  const widthOptions = getPreviewWidthOptions(data.mode);
  const shellStyle =
    isModalContext && modalWidth != null
      ? getPreviewNodeShellStyle(data.mode, getModalPreviewShellWidth(data.mode, modalWidth))
      : getPreviewNodeShellStyle(data.mode);
  const contentStyle = getPreviewNodeWidthStyle(width);
  const isActive = data.mode === mode;
  const Icon = MODE_ICONS[data.mode];
  const headerToneClass = isActive ? styles.headerActive : styles.headerInactive;

  const handleSelectMode = useCallback(
    (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();

      if (data.mode !== mode) {
        changeMode(data.mode);
      }
    },
    [changeMode, data.mode, mode],
  );

  const handleWidthAction = useCallback(
    (key: Key) => {
      if (typeof key !== "string" || !key.startsWith("width:")) {
        return;
      }

      const nextWidth = Number(key.slice("width:".length));
      if (!Number.isFinite(nextWidth)) {
        return;
      }

      changePreviewWidth(data.mode, nextWidth);
    },
    [changePreviewWidth, data.mode],
  );

  return (
    <div className={styles.root} style={shellStyle}>
      <div className={clsx("nopan", styles.canvasShell)} style={contentStyle}>
        <div className={clsx(styles.headerRow, headerToneClass)}>
          <span
            className={clsx("preview-page-drag-handle", styles.dragHandle)}
            aria-label={t("preview.dragViewport")}
            role="button"
          >
            <GripVertical className={styles.dragHandleIcon} aria-hidden />
          </span>

          <button
            type="button"
            className={clsx("nopan nodrag", styles.headerModeButton)}
            data-preview-header={data.mode}
            aria-label={deviceLabel}
            aria-pressed={isActive}
            onClick={handleSelectMode}
            onMouseDown={handleSelectMode}
          >
            <Icon className={styles.modeIcon} aria-hidden />
            <span className={styles.modeLabel}>{deviceLabel}</span>
          </button>

          {isModalContext ? (
            <span className={styles.modalWidthLabel}>{widthLabel}</span>
          ) : (
            <Dropdown>
              <Dropdown.Trigger
                className={clsx("nopan nodrag", styles.headerWidthTrigger)}
                aria-label={t("preview.widthOptionsAria", { label: widthLabel })}
              >
                <span className={styles.widthLabel}>{widthLabel}</span>
                <ChevronDown className={styles.chevronIcon} aria-hidden="true" />
              </Dropdown.Trigger>

              <Dropdown.Popover placement="bottom end" className={styles.popover}>
                <Dropdown.Menu
                  aria-label={t("preview.widthMenuAria", { mode: data.mode })}
                  onAction={handleWidthAction}
                >
                  {widthOptions.map((option) => (
                    <Dropdown.Item
                      key={option.width}
                      id={`width:${option.width}`}
                      textValue={option.label}
                      aria-current={option.width === width ? "true" : undefined}
                    >
                      <WidthMenuRow label={option.label} showCheck={option.width === width} />
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          )}
        </div>

        <PreviewViewport
          mode={data.mode}
          className={clsx("nopan nodrag", styles.canvasBase)}
          onClick={handleSelectMode}
          onMouseDown={handleSelectMode}
        >
          <PreviewBlocksContent blocks={blocks} previewEnabled={previewEnabled} />
        </PreviewViewport>
      </div>
    </div>
  );
});
