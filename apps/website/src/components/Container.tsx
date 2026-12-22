import type { ReactNode } from "react";

type ContainerProps = {
  children: ReactNode;
  className?: string;
};

export function Container({ children, className = "" }: ContainerProps) {
  return (
    <div className={`site-container mx-auto w-full max-w-[1200px] ${className}`}>{children}</div>
  );
}
