import {
  getQubixRootProps,
  useLabeledSlotItems,
  useSlotActiveKey,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
import type { ComponentPropsWithoutRef } from "react";
import { useMemo } from "react";

import { type TabsProps } from "./types";

type TabsQubixProps = TabsProps & SlotBlockProps;

export type TabsComponentProps = TabsQubixProps &
  Omit<ComponentPropsWithoutRef<"div">, keyof TabsQubixProps>;

export function Tabs({
  ariaLabel = "Tabs",
  layout,
  children,
  panelTitles,
  editorSlotBlockId,
  className,
  ...divProps
}: TabsComponentProps) {
  const items = useLabeledSlotItems({
    children,
    parentBlockType: "tabs",
    titleOverrides: panelTitles,
  });

  const itemKeys = useMemo(() => items.map((item) => item.key), [items]);
  const [activeKey, setActiveKey] = useSlotActiveKey(editorSlotBlockId, itemKeys);
  const activeItem = items.find((item) => item.key === activeKey) ?? items[0];
  const rootProps = getQubixRootProps(layout, { type: "tabs" });

  return (
    <div {...rootProps} {...divProps} className={className}>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={ariaLabel}>
        {items.map((item) => {
          const isActive = item.key === activeKey;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabs-panel-${item.key}`}
              id={`tabs-tab-${item.key}`}
              onClick={() => setActiveKey(item.key)}
              className={`rounded-[4px] border px-3.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                isActive
                  ? "border-site-accent-border bg-site-brand-soft text-site-ink"
                  : "border-site-line bg-site-surface text-site-muted hover:border-site-accent-border hover:text-site-ink"
              }`}
            >
              {item.title}
            </button>
          );
        })}
      </div>

      {activeItem ? (
        <div
          id={`tabs-panel-${activeItem.key}`}
          role="tabpanel"
          aria-labelledby={`tabs-tab-${activeItem.key}`}
          className="tab-panel-enter mt-4"
          key={activeItem.key}
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
