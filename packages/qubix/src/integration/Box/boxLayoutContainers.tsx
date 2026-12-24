import clsx from "clsx";
import { isValidElement, type CSSProperties, type ElementType, type ReactNode } from "react";

import { type DeviceLayout, type QubixLayout, type QubixNode } from "@/validation";

import { RenderBlockChildren } from "../RenderBlockChildren";
import { getLayoutForMode, getOptionalBooleanForMode, getValueForMode } from "../utils";

import { resolveFlexLayoutClass, resolveRowChildFlex } from "./boxLayout";
import { type BoxProps } from "./types";

import styles from "./styles.module.scss";

const alignmentToJustify: Record<string, string> = {
  left: "start",
  center: "center",
  right: "end",
};

const flexLayoutClasses: Record<string, string> = {
  column: styles.flexCol,
  "column-reverse": styles.flexColReverse,
  row: styles.flexRow,
  "row-reverse": styles.flexRowReverse,
};

function renderLayoutContainer({
  hasLink,
  linkHref,
  isNewTab,
  className,
  style,
  children,
}: {
  hasLink: boolean;
  linkHref: string | undefined;
  isNewTab: boolean;
  className: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  const ContainerTag: ElementType = hasLink ? "a" : "div";

  return (
    <ContainerTag
      className={clsx(className, hasLink && styles.link)}
      style={style}
      {...(hasLink
        ? {
            href: linkHref,
            target: isNewTab ? "_blank" : "_self",
            rel: isNewTab ? "noopener noreferrer" : undefined,
          }
        : {})}
    >
      {children}
    </ContainerTag>
  );
}

function wrapRowChild(
  child: ReactNode,
  index: number,
  resolvedChildrenMaxWidths: (number | null | undefined)[] | undefined,
  hasMaxWidths: boolean,
): ReactNode {
  const key = isValidElement(child) && child.key != null ? child.key : index;

  return (
    <div
      key={key}
      className={styles.rowChild}
      style={
        hasMaxWidths ? { flex: resolveRowChildFlex(resolvedChildrenMaxWidths?.[index]) } : undefined
      }
    >
      {child}
    </div>
  );
}

type BoxLayoutSharedProps = {
  device: "desktop" | "mobile";
  hasLink: boolean;
  linkHref: string | undefined;
  isNewTab: boolean;
  gap: BoxProps["gap"];
  children?: React.ReactNode[] | QubixNode[];
};

export function BoxGridLayout({
  device,
  hasLink,
  linkHref,
  isNewTab,
  gap,
  columnsCount,
  stretchChildren,
  children,
}: BoxLayoutSharedProps & {
  columnsCount: BoxProps["columnsCount"];
  stretchChildren: BoxProps["stretchChildren"];
}) {
  const gapVal = getValueForMode(gap, device);
  const columnsCountVal = getValueForMode(columnsCount ?? ["4"], device) ?? "4";
  const stretchChildrenVal = getOptionalBooleanForMode(stretchChildren, device);

  return renderLayoutContainer({
    hasLink,
    linkHref,
    isNewTab,
    className: clsx(
      "qubix-layout-container",
      styles.gridContainer,
      stretchChildrenVal && styles.stretchChildren,
    ),
    style: {
      gap: `${gapVal}px`,
      gridTemplateColumns: `repeat(var(--columns-count, 2), minmax(0, 1fr))`,
      "--columns-count": columnsCountVal,
    } as CSSProperties,
    children: <RenderBlockChildren children={children} />,
  });
}

export function BoxFlexLayout({
  device,
  hasLink,
  linkHref,
  isNewTab,
  gap,
  direction,
  reverse,
  alignItems,
  layout,
  children,
  childLayouts,
  childrenMaxWidths,
}: BoxLayoutSharedProps & {
  direction: BoxProps["direction"];
  reverse: BoxProps["reverse"];
  alignItems: BoxProps["alignItems"];
  layout?: DeviceLayout;
  childLayouts?: QubixLayout[];
  childrenMaxWidths?: (number | null | undefined)[];
}) {
  const gapVal = getValueForMode(gap ?? ["8"], device);
  const directionVal = getValueForMode(direction ?? ["column"], device) ?? "column";
  const reverseVal = getOptionalBooleanForMode(reverse, device);
  const layoutClass = resolveFlexLayoutClass(directionVal, reverseVal);
  const alignItemsVal =
    alignItems && layoutClass.startsWith("row") ? getValueForMode(alignItems, device) : undefined;
  const isRow = layoutClass.startsWith("row");
  const resolvedChildrenMaxWidths =
    childrenMaxWidths ??
    childLayouts?.map((childLayout) => getLayoutForMode(childLayout, device).maxWidth ?? null);
  const hasMaxWidths = resolvedChildrenMaxWidths?.some((mw) => mw != null) ?? false;

  return renderLayoutContainer({
    hasLink,
    linkHref,
    isNewTab,
    className: clsx("qubix-layout-container", flexLayoutClasses[layoutClass]),
    style: {
      "--flex-gap": gapVal ? `${gapVal}px` : "8px",
      gap: "var(--flex-gap, 8px)",
      ...(isRow && { alignItems: alignItemsVal || "flex-start" }),
      ...(isRow &&
        hasMaxWidths && {
          justifyContent: alignmentToJustify[layout?.alignment ?? "left"] ?? "start",
        }),
    } as CSSProperties,
    children: (
      <RenderBlockChildren
        children={children}
        mapChild={
          isRow
            ? (child, index) => wrapRowChild(child, index, resolvedChildrenMaxWidths, hasMaxWidths)
            : undefined
        }
      />
    ),
  });
}
