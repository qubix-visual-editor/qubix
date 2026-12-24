import clsx from "clsx";
import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";

import { type DeviceLayout } from "@/validation";

import { getQubixRootProps } from "../qubixSurface";
import { resolveTypographyTextAlign } from "../typographyTextAlign";
import { useDevice } from "../useQubix";
import { getValueForMode } from "../utils";

import { type RichTextProps } from "./types";

import styles from "./RichText.module.scss";

type RichTextVariantProp = readonly [string] | readonly [string, string];

type RichTextQubixProps = RichTextProps & {
  variant?: RichTextVariantProp;
  layout?: DeviceLayout;
};

export type RichTextComponentProps = RichTextQubixProps &
  Omit<ComponentPropsWithoutRef<"div">, keyof RichTextQubixProps>;

/**
 * Public / runtime RichText — HTML only. TipTap lives in the editor package
 * as `EditableRichText` and must not be imported on public surfaces.
 *
 * Expects content already sanitized at write time (editor commit /
 * `patchRichTextInPageConfig`). Call `sanitizeRichTextHtml` yourself if you
 * set HTML outside that path.
 */
export const RichText = forwardRef<HTMLDivElement, RichTextComponentProps>(function RichText(
  { content, color, textAlign, variant, layout, className, style, ...divProps },
  ref,
) {
  const device = useDevice();
  const colorValue = color ? getValueForMode(color, device) : undefined;
  const resolvedVariant = variant ? getValueForMode(variant, device) : undefined;
  const resolvedTextAlign = resolveTypographyTextAlign({ textAlign }, layout, device);
  const rootProps = getQubixRootProps(layout, { type: "richText" });
  const containerStyle = useMemo(
    () => (colorValue ? { color: colorValue } : undefined),
    [colorValue],
  );
  const html = typeof content === "string" ? content : "";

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
      <div className={styles.container} data-text-align={resolvedTextAlign} style={containerStyle}>
        <div
          className={styles.prose}
          data-rich-text
          {...(resolvedVariant ? { "data-variant": resolvedVariant } : {})}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
});

RichText.displayName = "RichText";
