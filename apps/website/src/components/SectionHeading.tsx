type SectionHeadingProps = {
  label: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeading({ label, title, description, className = "" }: SectionHeadingProps) {
  return (
    <div className={`max-w-xl ${className}`}>
      <p className="eyebrow" data-editable-text="label">
        {label}
      </p>
      <h2
        className="display section-title mt-3 font-semibold leading-[1.1] tracking-[-0.03em] text-site-ink"
        data-editable-text="title"
      >
        {title}
      </h2>
      {description ? (
        <p className="lede mt-4 max-w-none text-[17px]" data-editable-text="description">
          {description}
        </p>
      ) : null}
    </div>
  );
}
