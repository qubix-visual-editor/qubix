import {
  getQubixRootProps,
  QubixSlotPanels,
  useSlotItems,
  useSlotActiveKey,
  type QubixRootProps,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
import type { ComponentPropsWithoutRef } from "react";
import { useMemo } from "react";

import { type TabsProps } from "./types";

type TabsQubixProps = TabsProps & SlotBlockProps & { rootProps?: QubixRootProps };

export type TabsComponentProps = TabsQubixProps &
  Omit<ComponentPropsWithoutRef<"div">, keyof TabsQubixProps>;

export function Tabs({
  ariaLabel = "Tabs",
  layout,
  rootProps = getQubixRootProps(layout, { type: "tabs" }),
  children,
  panelTitles,
  editorSlotBlockId,
  className,
  ...divProps
}: TabsComponentProps) {
  const items = useSlotItems(children, {
    parentBlockType: "tabs",
    titleOverrides: panelTitles,
  });
  const itemKeys = useMemo(() => items.map((item) => item.key), [items]);
  const [activeKey, setActiveKey] = useSlotActiveKey(editorSlotBlockId, itemKeys);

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
              className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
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

      <QubixSlotPanels
        items={items}
        activeKey={activeKey}
        keepMounted
        className="tab-panel-enter mt-4"
        getPanelProps={({ key }) => ({
          id: `tabs-panel-${key}`,
          "aria-labelledby": `tabs-tab-${key}`,
        })}
      />
    </div>
  );
}
