import { blockName } from "../core/commands/blockName";

import { BlockToolbar } from "./BlockToolbar";

import overlay from "./overlay.module.css";

import styles from "../editor.module.css";

import type { Session } from "../api/useSession";
import type { Commands } from "../commands/createCommands";
import type { StartDrag } from "../dnd/useDrag";

export function Frame({
  phone,
  environment,
  commands,
  start,
  selectBlock,
}: {
  phone?: boolean;
  environment: Session["environment"];
  commands: Commands;
  start: StartDrag;
  selectBlock: Session["selectBlock"];
}) {
  const { block } = commands;

  if (!block) return null;

  return (
    <div className={styles.frame} data-overlay-for={block.id} data-selected-frame="">
      {phone ? (
        <div className={`${overlay.toolbar} ${overlay.phoneLabel}`}>
          <span className={overlay.name}>{blockName(environment, block)}</span>
        </div>
      ) : (
        <BlockToolbar
          commands={commands}
          environment={environment}
          start={start}
          selectBlock={selectBlock}
        />
      )}
    </div>
  );
}
