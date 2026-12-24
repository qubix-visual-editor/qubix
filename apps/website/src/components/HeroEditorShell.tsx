import type { ReactNode } from "react";

import { responsiveClass } from "@qubix-editor/editor/integration";

import { NestingTreeMock } from "./NestingTreeMock";
import { useLayoutMode } from "../hooks/useLayoutMode";

type HeroEditorShellProps = {
  children?: ReactNode;
};

export function HeroEditorShell({ children }: HeroEditorShellProps) {
  const mode = useLayoutMode();

  return (
    <div
      className="glow-border overflow-hidden rounded-[6px] border border-site-line bg-site-canvas-deep shadow-[0_24px_64px_rgb(0_0_0/0.12)]"
      aria-hidden
    >
      <div className="flex items-center gap-3 border-b border-site-line bg-site-surface px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-[1px] bg-[#ff5f57]" />
          <span className="size-2 rounded-[1px] bg-[#febc2e]" />
          <span className="size-2 rounded-[1px] bg-[#28c840]" />
        </div>
        <span className="font-mono text-[11px] text-site-muted">qubix — page editor</span>
        <span
          className={responsiveClass(mode, {
            base: "ml-auto font-mono text-[10px] uppercase tracking-[0.14em] text-site-muted",
            mobile: "hidden",
            desktop: "inline",
          })}
        >
          Catalog · Canvas · JSON
        </span>
      </div>

      <div
        className={responsiveClass(mode, {
          base: "min-h-[280px]",
          mobile: "flex flex-col",
          desktop: "grid grid-cols-[220px_1fr]",
        })}
      >
        <aside
          className={responsiveClass(mode, {
            base: "border-site-line bg-site-surface",
            mobile: "border-b",
            desktop: "border-r",
          })}
        >
          <NestingTreeMock bare />
        </aside>
        <div className="min-w-0 bg-site-canvas p-5">{children}</div>
      </div>
    </div>
  );
}
