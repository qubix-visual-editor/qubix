import clsx from "clsx";
import { getQubixRootProps } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";

import type { SplitFeatureSectionProps } from "./SplitFeatureSection.config";

import styles from "./SplitFeatureSection.module.scss";

type SplitFeatureSectionComponentProps = SplitFeatureSectionProps & {
  layout?: DeviceLayout;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
};

export function SplitFeatureSection({
  heading,
  finePrint,
  image,
  layout,
  className,
  onClick,
}: SplitFeatureSectionComponentProps) {
  const rootProps = getQubixRootProps(layout, { type: "docSplitFeatureSection" });

  return (
    <div {...rootProps} className={clsx(styles.root, className)} onClick={onClick}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.heading} data-editable-text="heading">
            {heading}
          </h2>
          <p className={styles.finePrint} data-editable-text="finePrint">
            {finePrint}
          </p>
        </div>

        <div className={styles.bannerWrap}>
          <img className={styles.banner} src={image} alt="" />
        </div>
      </div>
    </div>
  );
}
