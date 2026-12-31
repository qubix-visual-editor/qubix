import {
  getValueForMode,
  getOptionalBooleanForMode,
  resolveRowChildFlex,
  resolveFlexLayoutClass,
  resolveImagePropForMode,
  resolveTypographyTextAlign,
  getLayoutForMode,
  getQubixRootProps,
  getStylesForMode,
} from "@qubix-editor/core/integration";

import type { Device } from "./types.js";
import type {
  QubixNode,
  DeviceLayout,
  DeviceTuple,
  TextAlign,
} from "@qubix-editor/core/validation";

export function slotItems(nodes: QubixNode[], prefix = "Slot") {
  return nodes.map((node, index) => ({
    key: node.id,
    title: node.layerTitle || prefix + " " + (index + 1),
    node,
  }));
}

export function blockProps(node: QubixNode, mode: Device) {
  const layout = getLayoutForMode(node.layout, mode);
  const styles = node.styles && getStylesForMode(node.styles, mode);
  const rootProps = getQubixRootProps(layout, { type: node.type, styles });

  // DOM style bindings in Vue and Angular do not append units like React does.
  for (const [key, value] of Object.entries(rootProps.style)) {
    if (typeof value === "number" && key.startsWith("border"))
      Object.assign(rootProps.style, { [key]: value + "px" });
  }

  return { ...node.props, rootProps, layout, styles, children: node.children };
}

export function rowFlex(node: QubixNode, mode: Device) {
  return resolveRowChildFlex(getLayoutForMode(node.layout, mode).maxWidth);
}

export type BlockProps = Record<string, unknown> & {
  layout?: DeviceLayout;
  link?: { href?: string; isNewTab?: boolean };
  children?: QubixNode[];
  reverse?: boolean | DeviceTuple<boolean>;
  stretchChildren?: boolean | DeviceTuple<boolean>;
  textAlign?: TextAlign | DeviceTuple<TextAlign>;
};

function value(field: unknown, mode: Device, fallback = "") {
  return String((Array.isArray(field) ? getValueForMode(field, mode) : field) ?? fallback);
}

function linkProps({ link }: BlockProps) {
  const requested = link?.href?.trim();
  const href =
    requested &&
    requested !== "#" &&
    !/^(?:javascript|vbscript|data):/i.test(requested.replace(/[\t\r\n]/g, ""))
      ? requested
      : undefined;

  return { href, target: link?.isNewTab ? "_blank" : "_self" };
}

const justify = { left: "start", center: "center", right: "end" };

export function boxView(props: BlockProps, mode: Device) {
  const grid = value(props.layoutType, mode) === "grid";
  const flex = resolveFlexLayoutClass(
    value(props.direction, mode, "column"),
    getOptionalBooleanForMode(props.reverse, mode),
  );
  const row = !grid && flex.startsWith("row");
  const direction: "grid" | "row" | "column" = grid ? "grid" : row ? "row" : "column";
  const gap = value(props.gap, mode, "8") + "px";
  const boxStyle = grid
    ? {
        display: "grid",
        gap,
        gridTemplateColumns: "repeat(" + value(props.columnsCount, mode, "4") + ", minmax(0,1fr))",
        alignItems: getOptionalBooleanForMode(props.stretchChildren, mode) ? "stretch" : "start",
      }
    : {
        display: "flex",
        gap,
        flexDirection: flex,
        justifyContent: row ? justify[props.layout?.alignment ?? "left"] : undefined,
        alignItems: row ? value(props.alignItems, mode, "flex-start") : undefined,
      };

  return {
    ...linkProps(props),
    direction,
    row,
    reverse: !grid && flex.endsWith("-reverse"),
    boxStyle,
  };
}

export function textView(props: BlockProps, mode: Device) {
  return {
    align: resolveTypographyTextAlign(props, props.layout, mode),
    color: value(props.color, mode),
    variant: value(props.variant, mode) || undefined,
  };
}

export function imageView(props: BlockProps, mode: Device) {
  const image = resolveImagePropForMode(props.url, mode);
  const [width, height] = image.aspectStr?.split("x") ?? [];

  return {
    ...linkProps(props),
    src: image.imageUrl,
    width,
    height,
    fit: value(props.objectFit, mode, "cover"),
    loading: value(props.loading, mode, "lazy"),
  };
}

// Preserve the combined view for existing adapter consumers.
export function presentation(props: BlockProps, mode: Device) {
  return { ...boxView(props, mode), ...textView(props, mode), ...imageView(props, mode) };
}
