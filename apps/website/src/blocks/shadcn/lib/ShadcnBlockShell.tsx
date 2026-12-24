import { getQubixRootProps } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import { cn } from "cn";
import type { ReactNode } from "react";

type ShadcnBlockShellProps = {
  layout?: DeviceLayout;
  type: string;
  className?: string;
  children: ReactNode;
};

export function ShadcnBlockShell({ layout, type, className, children }: ShadcnBlockShellProps) {
  const rootProps = getQubixRootProps(layout, { type });

  return (
    <div {...rootProps} className={cn("w-full", className)}>
      {children}
    </div>
  );
}
