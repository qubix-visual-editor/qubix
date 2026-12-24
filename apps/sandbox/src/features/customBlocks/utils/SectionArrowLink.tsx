import styles from "./SectionArrowLink.module.scss";

type SectionArrowLinkProps = {
  label: string;
  href?: { href?: string };
  editableProp?: string;
};

export function SectionArrowLink({ label, href, editableProp }: SectionArrowLinkProps) {
  return (
    <a className={styles.root} href={href?.href ?? "#"}>
      <span {...(editableProp ? { "data-editable-text": editableProp } : {})}>{label}</span>
      <span aria-hidden className={styles.arrow}>
        →
      </span>
    </a>
  );
}
