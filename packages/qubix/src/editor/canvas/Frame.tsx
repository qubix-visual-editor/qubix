import { BlockToolbar } from "./BlockToolbar";

import styles from "../editor.module.css";

import type { Session } from "../api/useSession";
import type { Commands } from "../commands/createCommands";
import type { StartDrag } from "../dnd/useDrag";

export function Frame({
  environment,
  commands,
  start,
  selectBlock,
}: {
  environment: Session["environment"];
  commands: Commands;
  start: StartDrag;
  selectBlock: Session["selectBlock"];
}) {
  const { block } = commands;

  if (!block) return null;

  return (
    <div className={styles.frame} data-overlay-for={block.id} data-selected-frame="">
      <BlockToolbar
        commands={commands}
        environment={environment}
        start={start}
        selectBlock={selectBlock}
      />
    </div>
  );
}
