import type { SVGProps } from "react";

export type QubixLogoProps = SVGProps<SVGSVGElement> & {
  className?: string;
};

/** Qubix Frame Q mark. Color via `currentColor`. */
export function QubixLogo({ className, ...props }: QubixLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden
      {...props}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M7.2 4h12.1A3.7 3.7 0 0 1 23 7.7v12.1a3.7 3.7 0 0 1-3.7 3.7H7.2A3.7 3.7 0 0 1 3.5 19.8V7.7A3.7 3.7 0 0 1 7.2 4Zm.85 3.35h10.4a1.55 1.55 0 0 1 1.55 1.55v10.4a1.55 1.55 0 0 1-1.55 1.55H8.05A1.55 1.55 0 0 1 6.5 19.3V8.9A1.55 1.55 0 0 1 8.05 7.35Z"
      />
      <path
        fill="currentColor"
        d="M16.55 16.2a1.75 1.75 0 0 1 2.48 0l8.05 8.05a1.75 1.75 0 1 1-2.48 2.48l-8.05-8.05a1.75 1.75 0 0 1 0-2.48Z"
      />
    </svg>
  );
}
