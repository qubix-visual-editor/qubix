import clsx from "clsx";
import { type CSSProperties, type ReactNode, useCallback, useRef } from "react";

import { canvasChromeStyles } from "../../styles";
import {
  formatPaddingPixels,
  getPaddingInsets,
  hasPaddingInsets,
  oppositePaddingField,
  parsePaddingValue,
  type PaddingChange,
  type PaddingField,
  type PaddingInsets,
} from "../paddingValue";
import { useViewportInverseScale } from "../useViewportInverseScale";

import styles from "./styles.module.scss";

type PaddingLayout = {
  paddingTop?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  paddingRight?: string;
};

type PaddingResizeHandlesProps = {
  layout: PaddingLayout;
  visible: boolean;
  onPaddingChange: (changes: PaddingChange) => void;
  children: ReactNode;
};

type HandleConfig = {
  field: PaddingField;
  axis: "x" | "y";
  sign: number;
  handleClass: string;
  positionClass: string;
  getStyle: (insets: PaddingInsets, inverseScale: number) => CSSProperties;
};

const PADDING_HANDLES: HandleConfig[] = [
  {
    field: "paddingTop",
    axis: "y",
    sign: 1,
    handleClass: canvasChromeStyles.paddingResizeHandleEdge,
    positionClass: styles.handleHorizontal,
    getStyle: (insets, inverseScale) => ({
      top: insets.top,
      left: insets.left,
      right: insets.right,
      transform: `translateY(-50%) scale(${inverseScale})`,
      cursor: "row-resize",
    }),
  },
  {
    field: "paddingBottom",
    axis: "y",
    sign: -1,
    handleClass: canvasChromeStyles.paddingResizeHandleEdge,
    positionClass: styles.handleHorizontal,
    getStyle: (insets, inverseScale) => ({
      bottom: insets.bottom,
      left: insets.left,
      right: insets.right,
      transform: `translateY(50%) scale(${inverseScale})`,
      cursor: "row-resize",
    }),
  },
  {
    field: "paddingLeft",
    axis: "x",
    sign: 1,
    handleClass: canvasChromeStyles.paddingResizeHandleSide,
    positionClass: styles.handleVertical,
    getStyle: (insets, inverseScale) => ({
      left: insets.left,
      top: insets.top,
      bottom: insets.bottom,
      transform: `translateX(-50%) scale(${inverseScale})`,
      cursor: "col-resize",
    }),
  },
  {
    field: "paddingRight",
    axis: "x",
    sign: -1,
    handleClass: canvasChromeStyles.paddingResizeHandleSide,
    positionClass: styles.handleVertical,
    getStyle: (insets, inverseScale) => ({
      right: insets.right,
      top: insets.top,
      bottom: insets.bottom,
      transform: `translateX(50%) scale(${inverseScale})`,
      cursor: "col-resize",
    }),
  },
];

function PaddingTintZones({ insets }: { insets: PaddingInsets }) {
  if (!hasPaddingInsets(insets)) {
    return null;
  }

  return (
    <>
      {insets.top > 0 ? (
        <div
          className={clsx("editor-padding-zone-tint", styles.paddingZone, styles.paddingZoneTop)}
          style={{ height: insets.top }}
        />
      ) : null}
      {insets.bottom > 0 ? (
        <div
          className={clsx("editor-padding-zone-tint", styles.paddingZone, styles.paddingZoneBottom)}
          style={{ height: insets.bottom }}
        />
      ) : null}
      {insets.left > 0 ? (
        <div
          className={clsx("editor-padding-zone-tint", styles.paddingZone, styles.paddingZoneLeft)}
          style={{
            top: insets.top,
            bottom: insets.bottom,
            width: insets.left,
          }}
        />
      ) : null}
      {insets.right > 0 ? (
        <div
          className={clsx("editor-padding-zone-tint", styles.paddingZone, styles.paddingZoneRight)}
          style={{
            top: insets.top,
            bottom: insets.bottom,
            width: insets.right,
          }}
        />
      ) : null}
    </>
  );
}

export function PaddingResizeHandles({
  layout,
  visible,
  onPaddingChange,
  children,
}: PaddingResizeHandlesProps) {
  const { zoom, inverseScale } = useViewportInverseScale();
  const dragRef = useRef<{
    field: PaddingField;
    startPointer: number;
    startValue: number;
    sign: number;
    axis: "x" | "y";
  } | null>(null);

  const insets = getPaddingInsets(layout);

  const handlePointerDown = useCallback(
    (field: PaddingField, axis: "x" | "y", sign: number) => (event: React.PointerEvent) => {
      event.preventDefault();
      event.stopPropagation();

      const startPointer = axis === "x" ? event.clientX : event.clientY;
      const startValue = parsePaddingValue(layout[field]);

      dragRef.current = { field, startPointer, startValue, sign, axis };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [layout],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent) => {
      const drag = dragRef.current;

      if (!drag) {
        return;
      }

      const currentPointer = drag.axis === "x" ? event.clientX : event.clientY;
      const delta = ((currentPointer - drag.startPointer) * drag.sign) / zoom;
      const nextValue = formatPaddingPixels(drag.startValue + delta);

      if (event.shiftKey) {
        const opposite = oppositePaddingField[drag.field];

        onPaddingChange({ [drag.field]: nextValue, [opposite]: nextValue });
      } else {
        onPaddingChange({ [drag.field]: nextValue });
      }
    },
    [onPaddingChange, zoom],
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  return (
    <div className={styles.root}>
      {children}
      {visible ? (
        <div className={styles.paddingEditorLayer} aria-hidden>
          <PaddingTintZones insets={insets} />
          {PADDING_HANDLES.map(({ field, axis, sign, handleClass, positionClass, getStyle }) => (
            <div
              key={field}
              className={clsx(handleClass, positionClass)}
              style={getStyle(insets, inverseScale)}
              onPointerDown={handlePointerDown(field, axis, sign)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
