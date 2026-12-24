import clsx from "clsx";
import { getQubixRootProps } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";

import type { PricingSectionProps } from "./PricingSection.config";

import styles from "./PricingSection.module.scss";

type PricingSectionComponentProps = PricingSectionProps & {
  layout?: DeviceLayout;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
};

export function PricingSection({
  heading,
  description,
  image,
  layout,
  className,
  onClick,
}: PricingSectionComponentProps) {
  const rootProps = getQubixRootProps(layout, { type: "docPricingSection" });

  return (
    <div {...rootProps} className={clsx(styles.root, className)} onClick={onClick}>
      <div className={styles.container}>
        <div className={styles.imageWrap}>
          <img className={styles.image} src={image} alt="" />
        </div>

        <div className={styles.content}>
          <h2 className={styles.heading} data-editable-text="heading">
            {heading}
          </h2>
          <p className={styles.description} data-editable-text="description">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
