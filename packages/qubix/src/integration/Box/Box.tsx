import clsx from "clsx";
import { forwardRef, type ComponentPropsWithoutRef } from "react";

import {
  type QubixNode,
  type QubixLayout,
  type DeviceStyles,
  type DeviceLayout,
} from "@/validation";

import { getQubixRootProps } from "../qubixSurface";
import { useDevice } from "../useQubix";
import { getValueForMode } from "../utils";

import { BoxFlexLayout, BoxGridLayout } from "./boxLayoutContainers";
import { type BoxProps } from "./types";

type BoxQubixProps = BoxProps & {
  rootProps?: ReturnType<typeof getQubixRootProps>;
  layout?: DeviceLayout;
  styles?: DeviceStyles;
  children?: React.ReactNode[] | QubixNode[];
  childLayouts?: QubixLayout[];
  childrenMaxWidths?: (number | null | undefined)[];
};

export type BoxComponentProps = BoxQubixProps &
  Omit<ComponentPropsWithoutRef<"div">, keyof BoxQubixProps>;

export const Box = forwardRef<HTMLDivElement, BoxComponentProps>(function Box(
  {
    layout,
    styles: blockStyles,
    children,
    childLayouts,
    childrenMaxWidths,
    layoutType = ["flex"],
    direction = ["column"],
    reverse,
    alignItems,
    gap = ["8"],
    columnsCount = ["4"],
    stretchChildren,
    link,
    className,
    onClick,
    style,
    rootProps: suppliedRoot,
    ...divProps
  },
  ref,
) {
  const device = useDevice();
  const layoutTypeVal = getValueForMode(layoutType, device);
  const rootProps = suppliedRoot ?? getQubixRootProps(layout, { type: "box", styles: blockStyles });
  const rootDivProps = {
    ref,
    ...rootProps,
    ...divProps,
    className: clsx("qubix-layout-root", className),
    onClick,
    style: style ? { ...rootProps.style, ...style } : rootProps.style,
  };
  const hasLink = Boolean(link?.href && link.href !== "#");
  const linkHref = link?.href;
  const isNewTab = link?.isNewTab ?? false;
  const layoutShared = { device, hasLink, linkHref, isNewTab, gap, children };

  return (
    <div {...rootDivProps}>
      {layoutTypeVal === "grid" ? (
        <BoxGridLayout
          {...layoutShared}
          columnsCount={columnsCount}
          stretchChildren={stretchChildren}
        />
      ) : (
        <BoxFlexLayout
          {...layoutShared}
          direction={direction}
          reverse={reverse}
          alignItems={alignItems}
          layout={layout}
          childLayouts={childLayouts}
          childrenMaxWidths={childrenMaxWidths}
        />
      )}
    </div>
  );
});

Box.displayName = "Box";
