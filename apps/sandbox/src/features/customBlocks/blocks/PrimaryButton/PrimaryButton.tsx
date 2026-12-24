import clsx from "clsx";
import { getQubixRootProps, useDevice, getValueForMode } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";

import type { PrimaryButtonProps } from "./PrimaryButton.config";

import styles from "./PrimaryButton.module.scss";

const variantClassName = {
  primary: styles.primary,
  secondary: styles.secondary,
  outline: styles.outline,
} as const;

type PrimaryButtonComponentProps = PrimaryButtonProps & {
  layout?: DeviceLayout;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
};

export function PrimaryButton({
  label,
  href,
  variant,
  layout,
  className,
  onClick,
}: PrimaryButtonComponentProps) {
  const device = useDevice();
  const variantValue = getValueForMode(variant, device);
  const rootProps = getQubixRootProps(layout, { type: "docPrimaryButton" });

  return (
    <div {...rootProps} className={clsx(styles.root, className)} onClick={onClick}>
      <div className={styles.container}>
        <a
          className={`${styles.button} ${variantValue && variantClassName[variantValue]}`}
          href={href?.href ?? "#"}
        >
          <span data-editable-text="label">{label}</span>
        </a>
      </div>
    </div>
  );
}
