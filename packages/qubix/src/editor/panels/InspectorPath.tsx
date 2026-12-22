import { t } from "@qubix-editor/locale";
import { Fragment } from "react";

import { blockName } from "../core/commands/blockName";

import styles from "./panel.module.css";

import type { QubixNode } from "../../validation";
import type { EmbeddedEnvironment } from "../provider/context";

export function InspectorPath({
  chain,
  environment,
  onSelect,
}: {
  chain: QubixNode[];
  environment: EmbeddedEnvironment;
  onSelect: (id: string) => void;
}) {
  if (!chain.length) {
    return null;
  }

  const currentId = chain[chain.length - 1]?.id;

  return (
    <nav className={styles.path} aria-label={t("embedded.nesting")} data-inspector-path="">
      {chain.map((node, index) => {
        const name = blockName(environment, node);
        const current = node.id === currentId;

        return (
          <Fragment key={node.id}>
            {index > 0 ? (
              <span className={styles.pathSep} aria-hidden="true">
                →
              </span>
            ) : null}
            {current ? (
              <span className={styles.blockTitle} aria-current="true">
                {name}
              </span>
            ) : (
              <button
                type="button"
                className={styles.pathCrumb}
                title={`${t("embedded.parent")} · ${name}`}
                onClick={() => onSelect(node.id)}
              >
                {name}
              </button>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
