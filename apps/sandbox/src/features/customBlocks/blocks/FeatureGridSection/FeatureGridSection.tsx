import clsx from "clsx";
import { getQubixRootProps, buildListEditableTextPath } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";

import { SectionIcon, type IconName } from "../../utils/SectionIcons";
import type { FeatureGridSectionProps } from "./FeatureGridSection.config";

import styles from "./FeatureGridSection.module.scss";

type FeatureGridSectionComponentProps = FeatureGridSectionProps & {
  layout?: DeviceLayout;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
};

export function FeatureGridSection({
  items,
  layout,
  className,
  onClick,
}: FeatureGridSectionComponentProps) {
  const rootProps = getQubixRootProps(layout, { type: "docFeatureGridSection" });

  return (
    <div {...rootProps} className={clsx(styles.root, className)} onClick={onClick}>
      <div className={styles.container}>
        <div className={styles.grid}>
          {items.map((item, index) => (
            <article key={index} className={styles.card}>
              <SectionIcon name={item.icon as IconName} className={styles.icon} />
              <h3
                className={styles.title}
                data-editable-text={buildListEditableTextPath("items", "title", index)}
              >
                {item.title}
              </h3>
              <p
                className={styles.description}
                data-editable-text={buildListEditableTextPath("items", "description", index)}
              >
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
