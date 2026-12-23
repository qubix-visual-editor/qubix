import { Select } from "@heroui/react";
import { useContext, type ReactNode } from "react";

import { DisplayContext } from "../provider/context";

export function EditorSelect({
  children,
  value,
  richText = false,
}: {
  children: ReactNode;
  value?: ReactNode;
  richText?: boolean;
}) {
  const scope = useContext(DisplayContext)?.scope;

  return (
    <>
      <Select.Trigger>
        <Select.Value>{value}</Select.Value>
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover
        data-qubix-popover={scope}
        data-rich-text-link-overlay={richText ? "" : undefined}
      >
        {children}
      </Select.Popover>
    </>
  );
}
