import clsx from "clsx";
import { getQubixRootProps, buildListEditableTextPath } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";

import { SectionLinkButton } from "../../utils/SectionLinkButton";
import type { HeroSectionProps } from "./HeroSection.config";

import styles from "./HeroSection.module.scss";

type HeroSectionComponentProps = HeroSectionProps & {
  layout?: DeviceLayout;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
};

export function HeroSection({
  brandName,
  navItems,
  headerCtaLabel,
  headerCtaHref,
  heading,
  description,
  image,
  primaryButtonLabel,
  primaryButtonHref,
  secondaryButtonLabel,
  secondaryButtonHref,
  layout,
  className,
  onClick,
}: HeroSectionComponentProps) {
  const rootProps = getQubixRootProps(layout, { type: "docHeroSection" });

  return (
    <div {...rootProps} className={clsx(styles.root, className)} onClick={onClick}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden />
            <span className={styles.brandName} data-editable-text="brandName">
              {brandName}
            </span>
          </div>

          <nav className={styles.nav} aria-label="Main">
            {navItems.map((item, index) => (
              <a key={index} className={styles.navLink} href={item.href?.href ?? "#"}>
                <span data-editable-text={buildListEditableTextPath("navItems", "label", index)}>
                  {item.label}
                </span>
              </a>
            ))}
          </nav>

          <SectionLinkButton
            label={headerCtaLabel}
            href={headerCtaHref}
            variant="solid"
            editableProp="headerCtaLabel"
            className={styles.headerCta}
          />
        </header>

        <div className={styles.hero}>
          <div className={styles.content}>
            <h1 className={styles.heading} data-editable-text="heading">
              {heading}
            </h1>
            <p className={styles.description} data-editable-text="description">
              {description}
            </p>
            <div className={styles.actions}>
              <SectionLinkButton
                label={primaryButtonLabel}
                href={primaryButtonHref}
                variant="solid"
                editableProp="primaryButtonLabel"
              />
              <SectionLinkButton
                label={secondaryButtonLabel}
                href={secondaryButtonHref}
                variant="ghost"
                editableProp="secondaryButtonLabel"
              />
            </div>
          </div>

          <div className={styles.imageWrap}>
            <img className={styles.image} src={image} alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
