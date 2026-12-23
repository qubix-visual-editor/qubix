import type { ReactNode } from "react";

import { getQubixDropParentProps, responsiveClass } from "@qubix-editor/editor/integration";

import { NestingTreeMock } from "./NestingTreeMock";
import { useLayoutMode } from "../hooks/useLayoutMode";

type HeroEditorShellProps = {
  children?: ReactNode;
};

export function HeroEditorShell({ children }: HeroEditorShellProps) {
  const mode = useLayoutMode();

  return (
    <div className="product-window" aria-hidden>
      <div className="flex items-center gap-3 border-b border-site-line bg-site-surface px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <span className="font-mono text-[11px] text-site-muted">qubix — page editor</span>
        <span
          className={responsiveClass(mode, {
            base: "ml-auto text-[12px] text-site-muted",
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
            base: "border-site-line bg-site-surface-muted",
            mobile: "border-b",
            desktop: "border-r",
          })}
        >
          <NestingTreeMock bare />
        </aside>
        <div {...getQubixDropParentProps()} className="min-w-0 bg-site-canvas p-5">
          {children}
        </div>
      </div>
    </div>
  );
}
