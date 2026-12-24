import type { ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
  href: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
  external?: boolean;
  className?: string;
};

const variants = {
  primary:
    "border border-site-accent bg-site-accent text-site-accent-foreground hover:bg-site-accent-hover hover:border-site-accent-hover",
  secondary:
    "border border-site-line bg-site-surface text-site-ink hover:border-site-accent-border hover:bg-site-hover",
  ghost:
    "border border-site-line-subtle bg-transparent text-site-ink hover:border-site-accent-border hover:bg-site-hover",
};

const sizes = {
  md: "h-11 px-5",
  sm: "h-9 px-3.5",
};

export function Button({
  children,
  href,
  variant = "primary",
  size = "md",
  external = false,
  className = "",
}: ButtonProps) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-[4px] font-mono text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {children}
    </a>
  );
}
