import clsx from "clsx";
import { Resizable } from "re-resizable";
import { forwardRef, type ReactNode, useCallback, useMemo } from "react";

import { usePreviewEditorMode } from "../../PreviewArea/PreviewFlowCanvas/PreviewDeviceContext";
import { usePreviewWidth } from "../../PreviewArea/PreviewFlowCanvas/PreviewWidthContext";
import { resolveContainerOverlayVariant } from "../../styles";
import { isEventOnDescendantBlock } from "../editorFrameInteraction";
import { type PaddingInsets } from "../paddingValue";
import { useFrameSelection } from "../useFrameSelection";
import { useViewportInverseScale } from "../useViewportInverseScale";

import { FrameChrome } from "./FrameChrome";
import { buildSelectableFrameResizeHandles } from "./SelectableFrameResizeHandles";

import styles from "./styles.module.scss";

const MIN_BLOCK_WIDTH = 60;
const MIN_BLOCK_HEIGHT = 20;

export type SelectableFrameSelection = {
  isSelected: boolean;
  isSoleSelection: boolean;
};

type SelectableFrameChildren =
  | ReactNode
  | ((selection: SelectableFrameSelection) => ReactNode);

type SelectableFrameProps = {
  frameId: string;
  blockType: string;
  children: SelectableFrameChildren;
  isHidden?: boolean;
  isDropTarget?: boolean;
  dropRef?: (element: HTMLElement | null) => void;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  alignment?: "left" | "center" | "right";
  maxWidth?: number | null;
  height?: number | null;
  onMaxWidthChange?: (width: number) => void;
  onHeightChange?: (height: number) => void;
  paddingInsets?: PaddingInsets;
} & Omit<React.ComponentPropsWithoutRef<"div">, "onClick" | "children" | "maxWidth" | "height">;

export const SelectableFrame = forwardRef<HTMLDivElement, SelectableFrameProps>(
  (
    {
      frameId,
      blockType,
      children,
      isHidden,
      isDropTarget = false,
      dropRef,
      className,
      onClick,
      alignment,
      maxWidth,
      height,
      onMaxWidthChange,
      onHeightChange,
      paddingInsets,
      ...divProps
    },
    ref,
  ) => {
    const mode = usePreviewEditorMode();
    const { previewWidths } = usePreviewWidth();
    const {
      isSelected,
      isSoleSelection,
      isHovered,
      handleSelect,
      handleMouseEnter,
      handleMouseLeave,
    } = useFrameSelection(frameId, blockType);
    const { inverseScale } = useViewportInverseScale();
    const hasResizable = onMaxWidthChange || onHeightChange;
    const showHandles = isSelected && isSoleSelection;
    const insets = paddingInsets ?? { top: 0, right: 0, bottom: 0, left: 0 };
    const content =
      typeof children === "function"
        ? children({ isSelected, isSoleSelection })
        : children;

    const overlayVariant = resolveContainerOverlayVariant({
      isSelected,
      isHovered: isHovered && !isSelected,
      isDropTarget,
    });

    const sizes = useMemo(
      () => ({
        width: maxWidth != null ? maxWidth + insets.left + insets.right : "100%",
        height: height != null ? height + insets.top + insets.bottom : "auto",
      }),
      [height, insets.bottom, insets.left, insets.right, insets.top, maxWidth],
    );

    const setRef = useCallback(
      (element: HTMLDivElement | null) => {
        if (typeof ref === "function") {
          ref(element);
        } else if (ref) {
          ref.current = element;
        }
      },
      [ref],
    );

    const mergeRootRef = useCallback(
      (element: HTMLDivElement | null) => {
        dropRef?.(element);
        setRef(element);
      },
      [dropRef, setRef],
    );

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (isEventOnDescendantBlock(e, frameId)) {
          return;
        }

        if (onClick) {
          onClick(e);
        } else {
          handleSelect(e);
        }
      },
      [frameId, handleSelect, onClick],
    );

    const handleResizeStop = useCallback(
      (_e: MouseEvent | TouchEvent, direction: string, elementRef: HTMLElement) => {
        if (direction === "bottom" && onHeightChange) {
          onHeightChange(
            Math.max(MIN_BLOCK_HEIGHT, elementRef.offsetHeight - insets.top - insets.bottom),
          );
        } else if (direction !== "bottom") {
          onMaxWidthChange?.(
            Math.max(MIN_BLOCK_WIDTH, elementRef.offsetWidth - insets.left - insets.right),
          );
        }
      },
      [insets.bottom, insets.left, insets.right, insets.top, onHeightChange, onMaxWidthChange],
    );

    const frameClassName = clsx(
      styles.frame,
      isHidden && styles.frameHidden,
      hasResizable && styles.frameResizable,
      hasResizable && alignment === "center" && styles.frameAlignCenter,
      hasResizable && alignment === "right" && styles.frameAlignRight,
      className,
    );

    if (hasResizable) {
      const enabledHandles = showHandles
        ? {
            left: !!onMaxWidthChange,
            right: !!onMaxWidthChange,
            bottom: !!onHeightChange,
          }
        : false;

      const { handleComponents, handleStyles } = buildSelectableFrameResizeHandles({
        insets,
        inverseScale,
        onMaxWidthChange,
        onHeightChange,
      });

      const frameRootProps = {
        ...divProps,
        className: clsx("nopan", frameClassName),
        onClick: handleClick,
        onMouseEnter: handleMouseEnter,
        onMouseLeave: handleMouseLeave,
      };

      return (
        <Resizable
          size={sizes}
          maxWidth={previewWidths[mode]}
          minWidth={onMaxWidthChange ? MIN_BLOCK_WIDTH + insets.left + insets.right : undefined}
          minHeight={onHeightChange ? MIN_BLOCK_HEIGHT + insets.top + insets.bottom : undefined}
          enable={enabledHandles}
          onResize={handleResizeStop}
          handleComponent={handleComponents}
          handleStyles={handleStyles}
          {...(frameRootProps as Record<string, unknown>)}
        >
          <div className={clsx(styles.inner, height != null && styles.innerClipped)} ref={dropRef}>
            <FrameChrome frameId={frameId} overlayVariant={overlayVariant}>
              {content}
            </FrameChrome>
          </div>
        </Resizable>
      );
    }

    return (
      <div
        {...divProps}
        ref={mergeRootRef}
        className={frameClassName}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <FrameChrome frameId={frameId} overlayVariant={overlayVariant}>
          {content}
        </FrameChrome>
      </div>
    );
  },
);

SelectableFrame.displayName = "SelectableFrame";
