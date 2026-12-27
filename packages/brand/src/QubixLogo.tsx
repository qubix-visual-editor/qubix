import type { SVGProps } from "react";

export type QubixLogoProps = SVGProps<SVGSVGElement> & {
  className?: string;
};

/** Qubix cube and orbit on a transparent background. */
export function QubixLogo({ className, ...props }: QubixLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="none"
      className={className}
      aria-hidden
      {...props}
    >
      <path d="M40 375C31 347 121 290 237 250S462 189 472 226" stroke="#ffe8b9" strokeWidth="16" />
      <path fill="#bc3947" d="M100 140H420V364L296 440 100 372Z" />
      <path fill="#ffc48e" d="M100 140 224 72 420 140 296 208Z" />
      <path fill="#ff815b" d="M100 140 296 208V440L100 372Z" />
      <g transform="matrix(1 .347 0 1 140 185)" stroke="#fff1cd" strokeWidth="26">
        <rect width="104" height="104" rx="20" />
        <path d="M76 76 123 123" strokeLinecap="round" />
      </g>
      <path
        d="M472 226C482 256 390 315 275 354S50 409 40 375"
        stroke="#ffe8b9"
        strokeWidth="16"
        strokeLinecap="round"
      />
    </svg>
  );
}
