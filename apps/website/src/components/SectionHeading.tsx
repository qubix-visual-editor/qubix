type SectionHeadingProps = {
  label: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeading({ label, title, description, className = "" }: SectionHeadingProps) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <p className="eyebrow text-site-accent" data-editable-text="label">
        {label}
      </p>
      <h2
        className="display mt-4 text-3xl font-bold text-site-ink sm:text-4xl lg:text-[2.75rem]"
        data-editable-text="title"
      >
        {title}
      </h2>
      {description ? (
        <p
          className="mt-4 max-w-xl text-base leading-7 text-site-muted sm:text-lg"
          data-editable-text="description"
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
