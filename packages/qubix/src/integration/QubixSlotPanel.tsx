import { Children, type ReactNode } from "react";

import { resolveSlotActiveKey } from "./slotActiveKey";
import { EMPTY_SLOT_PLACEHOLDER } from "./slotEmptyPlaceholder";

import type { SlotItem } from "./slotChildren";

export type QubixSlotPanelProps = {
  active?: boolean;
  keepMounted?: boolean;
  children?: ReactNode;
  className?: string;
  id?: string;
  role?: string;
  "aria-labelledby"?: string;
};

function isEmptySlotContent(children: ReactNode) {
  return Children.toArray(children).length === 0;
}

export function QubixSlotPanel({
  active = true,
  keepMounted = false,
  children,
  className,
  id,
  role = "tabpanel",
  "aria-labelledby": labelledBy,
}: QubixSlotPanelProps) {
  if (!active && !keepMounted) {
    return null;
  }

  return (
    <div id={id} role={role} aria-labelledby={labelledBy} hidden={!active} className={className}>
      {isEmptySlotContent(children) ? EMPTY_SLOT_PLACEHOLDER : children}
    </div>
  );
}

export type QubixSlotPanelsProps = {
  items: readonly SlotItem[];
  activeKey: string;
  keepMounted?: boolean;
  className?: string;
  getPanelProps?: (item: SlotItem) => Pick<QubixSlotPanelProps, "id" | "aria-labelledby">;
};

export function QubixSlotPanels({
  items,
  activeKey,
  keepMounted,
  className,
  getPanelProps,
}: QubixSlotPanelsProps) {
  if (!items.length) return <QubixSlotPanel role="presentation" className={className} />;

  const selected = resolveSlotActiveKey(
    activeKey,
    items.map((item) => item.key),
  );

  return items.map((item) => (
    <QubixSlotPanel
      key={item.key}
      {...getPanelProps?.(item)}
      className={className}
      active={item.key === selected}
      keepMounted={keepMounted}
    >
      {item.content}
    </QubixSlotPanel>
  ));
}
