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
  primary: "border border-transparent bg-site-btn text-site-btn-fg hover:bg-site-btn-hover",
  secondary:
    "border border-site-line bg-transparent text-site-ink hover:border-[#09090b47] hover:bg-site-hover",
  ghost: "border border-transparent bg-transparent text-site-ink hover:bg-site-hover",
};

const sizes = {
  md: "h-[50px] rounded-[10px] px-6 text-base",
  sm: "h-10 rounded-[9px] px-4 text-[15px]",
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
      className={`inline-flex items-center justify-center gap-2 font-medium tracking-[-0.01em] transition-colors ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {children}
    </a>
  );
}
