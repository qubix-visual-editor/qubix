import clsx from "clsx";
import { forwardRef, type ComponentPropsWithoutRef } from "react";

import { type DeviceStyles, type DeviceLayout } from "@/validation";

import { getQubixRootProps } from "../qubixSurface";
import { resolveTypographyTextAlign } from "../typographyTextAlign";
import { useDevice } from "../useQubix";
import { getValueForMode } from "../utils";

import { type TextProps } from "./types";

import styles from "./Text.module.scss";

type TextVariantProp = readonly [string] | readonly [string, string];

type TextQubixProps = TextProps & {
  variant?: TextVariantProp;
  rootProps?: ReturnType<typeof getQubixRootProps>;
  layout?: DeviceLayout;
  styles?: DeviceStyles;
};

export type TextComponentProps = TextQubixProps &
  Omit<ComponentPropsWithoutRef<"div">, keyof TextQubixProps>;

export const Text = forwardRef<HTMLDivElement, TextComponentProps>(function Text(
  {
    text,
    color,
    textAlign,
    variant,
    layout,
    styles: blockStyles,
    className,
    style,
    rootProps: suppliedRoot,
    ...divProps
  },
  ref,
) {
  const device = useDevice();
  const colorValue = color ? getValueForMode(color, device) : undefined;
  const resolvedVariant = variant ? getValueForMode(variant, device) : undefined;
  const resolvedTextAlign = resolveTypographyTextAlign({ textAlign }, layout, device);
  const rootProps =
    suppliedRoot ?? getQubixRootProps(layout, { type: "text", styles: blockStyles });

  return (
    <div
      ref={ref}
      {...rootProps}
      {...divProps}
      className={clsx(styles.root, className)}
      style={{
        ...rootProps.style,
        ...style,
      }}
    >
      <div className={styles.container} style={colorValue ? { color: colorValue } : undefined}>
        <p
          data-editable-text="text"
          data-text
          data-text-align={resolvedTextAlign}
          {...(resolvedVariant ? { "data-variant": resolvedVariant } : {})}
        >
          {text}
        </p>
      </div>
    </div>
  );
});

Text.displayName = "Text";
