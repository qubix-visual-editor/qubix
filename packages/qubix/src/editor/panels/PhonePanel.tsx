import { useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

import { useEditorSession } from "../provider/editorSession";

import { PhoneControls, PhoneDock } from "./PhoneControls";
import { PhoneMore } from "./PhoneMore";

import styles from "./panel.module.css";

import type { SessionPresence } from "../collaboration";

type Props = {
  spacer: RefObject<HTMLDivElement | null>;
  open: boolean;
  presence?: SessionPresence;
  team: boolean;
  setTeam: (value: boolean) => void;
  collaboration: ReactNode;
  onClose?: () => void;
  children: ReactNode;
};

export function PhonePanel({
  spacer,
  open,
  presence,
  team,
  setTeam,
  collaboration,
  onClose,
  children,
}: Props) {
  const { api, helpOpen } = useEditorSession();
  const sheetRef = useRef<HTMLDivElement>(null);
  const showTeam = team && helpOpen;

  return (
    <>
      {createPortal(<div ref={spacer} data-phone-spacer="" aria-hidden="true" />, document.body)}
      {/* Only the inner surface moves during a drag. Keep the measured frame stable. */}
      <div
        className={styles.sheetFrame}
        data-phone-sheet={open ? "" : undefined}
        hidden={!open}
        ref={sheetRef}
      >
        <div className={styles.phoneSheet}>
          {open && !api.repairing && (
            <>
              <PhoneControls sheetRef={sheetRef} team={showTeam} setTeam={setTeam} />
              {children}
            </>
          )}
          {/* The collaboration session must survive collapsing the sheet. */}
          <PhoneMore
            collaboration={collaboration}
            team={team}
            setTeam={setTeam}
            onClose={onClose}
          />
        </div>
      </div>
      <PhoneDock presence={presence} team={showTeam} setTeam={setTeam} />
    </>
  );
}
