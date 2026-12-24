// Version is injected during build via vite define
declare const __VERSION__: string;
export const VERSION = typeof __VERSION__ !== "undefined" ? __VERSION__ : "1.0.0";
