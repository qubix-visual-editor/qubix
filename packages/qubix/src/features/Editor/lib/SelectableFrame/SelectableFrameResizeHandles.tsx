import clsx from "clsx";
import { type CSSProperties, type ReactElement } from "react";

import { canvasChromeStyles } from "../../styles";
import { hasPaddingInsets, type PaddingInsets } from "../paddingValue";

import styles from "./styles.module.scss";

export function buildSelectableFrameResizeHandles({
  insets,
  inverseScale,
  onMaxWidthChange,
  onHeightChange,
}: {
  insets: PaddingInsets;
  inverseScale: number;
  onMaxWidthChange?: (width: number) => void;
  onHeightChange?: (height: number) => void;
}): {
  handleComponents: Record<string, ReactElement>;
  handleStyles: Record<string, CSSProperties>;
} {
  const handleComponents: Record<string, ReactElement> = {};
  const handleStyles: Record<string, CSSProperties> = {};
  const hasInsets = hasPaddingInsets(insets);
  const sideInsetStyle = hasInsets
    ? { top: insets.top, bottom: insets.bottom, height: "auto" as const }
    : {};
  const bottomInsetStyle = hasInsets
    ? { left: insets.left, right: insets.right, width: "auto" as const }
    : {};

  if (onMaxWidthChange) {
    const sideHandleClass = hasInsets
      ? canvasChromeStyles.sizeResizeHandleSideInset
      : canvasChromeStyles.sizeResizeHandleSide;

    handleComponents.left = <div className={clsx(sideHandleClass, styles.handleLeft)} />;
    handleComponents.right = <div className={clsx(sideHandleClass, styles.handleRight)} />;
    handleStyles.left = {
      left: 0,
      ...sideInsetStyle,
      transform: `scale(${inverseScale})`,
      transformOrigin: "left center",
    };
    handleStyles.right = {
      right: 0,
      ...sideInsetStyle,
      transform: `scale(${inverseScale})`,
      transformOrigin: "right center",
    };
  }

  if (onHeightChange) {
    const bottomHandleClass = hasInsets
      ? canvasChromeStyles.sizeResizeHandleBottomInset
      : canvasChromeStyles.sizeResizeHandleBottom;

    handleComponents.bottom = <div className={clsx(bottomHandleClass, styles.handleBottom)} />;
    handleStyles.bottom = {
      bottom: 0,
      ...bottomInsetStyle,
      transform: `scale(${inverseScale})`,
      transformOrigin: "center bottom",
    };
  }

  return { handleComponents, handleStyles };
}
