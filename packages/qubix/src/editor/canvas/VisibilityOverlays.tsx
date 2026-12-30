import { useMemo } from "react";

import { hiddenOn, type HiddenOn } from "../../document/visibility";
import { VisibilityBadge } from "../ui/VisibilityBadge";

import styles from "./overlay.module.css";

import type { QubixNode } from "../../validation";
import type { EmbeddedEnvironment } from "../provider/context";

export function VisibilityOverlays({ environment }: { environment: EmbeddedEnvironment }) {
  const { pageConfig, mode = "desktop" } = environment;
  const entries = useMemo(() => {
    const items: { id: string; hidden: HiddenOn; hatched: boolean }[] = [];

    function walk(nodes: QubixNode[], covered = false) {
      for (const node of nodes) {
        const hidden = hiddenOn(node);
        const hatched = hidden === "both" || hidden === mode;

        if (hidden && !covered) items.push({ id: node.id, hidden, hatched });

        if (node.children) walk(node.children, covered || hatched);
      }
    }

    walk(pageConfig.blocks);

    for (const modal of Object.values(pageConfig.modals)) walk(modal.blocks);

    return items;
  }, [pageConfig, mode]);

  return (
    <>
      {entries.map(({ id, hidden, hatched }) => (
        <div key={id} className={styles.visibility} data-overlay-for={id} data-hatched={hatched}>
          <VisibilityBadge hidden={hidden} />
        </div>
      ))}
    </>
  );
}
