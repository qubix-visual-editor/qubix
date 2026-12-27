import { createPortal } from "react-dom";
import { t } from "@qubix-editor/locale";
import { endpointBase } from "../api/network";
import { download } from "../document/download";
import { useCollaborationSession } from "../hooks/useCollaborationSession";
import { useGuest } from "../hooks/useGuest";
import { useServerAvailability } from "../hooks/useServerAvailability";
import type { CollaborationProps } from "../types";
import { Frames } from "./Frames";
import { Participants } from "./Participants";
import { TokenForm } from "./TokenForm";
import css from "./style.css?inline";

export function Collaboration({ api, room, endpoint = "/collaboration" }: CollaborationProps) {
  const base = endpointBase(endpoint);

  return <Panel key={JSON.stringify([base, room])} api={api} room={room} endpoint={base} />;
}

function Panel(props: Required<CollaborationProps>) {
  const { api } = props;

  const ready = useServerAvailability(props.endpoint);
  const { user, editing, setEditing, rename } = useGuest();
  const { status, peers, token, changeToken, join, leave } = useCollaborationSession(props, user);

  function start() {
    setEditing(false);
    join();
  }

  if (!ready) {
    return null;
  }

  const inactive = !status || status === "revoked" || status === "denied" || status === "error";

  const conflict = status === "changed" || status === "invalid";

  return (
    <section className="qx-guests" aria-label={t("collaboration.title")}>
      <style>{css}</style>
      {inactive ? (
        <TokenForm token={token} onChange={changeToken} onStart={start} />
      ) : (
        <div className="qx-row">
          <span
            role="status"
            title={t(`collaboration.${status}`)}
            aria-label={t(`collaboration.${status}`)}
            className="qx-status"
            data-status={status}
          />
          <Participants user={user} peers={peers} edit={() => setEditing(!editing)} />
          <button type="button" className="qx-leave" onClick={leave}>
            {t("collaboration.leave")}
          </button>
        </div>
      )}
      {editing && !inactive && (
        <label className="qx-row">
          {t("collaboration.name")}
          <input
            type="text"
            maxLength={40}
            placeholder={t("collaboration.guest")}
            value={user.name}
            onChange={(event) => rename(event.target.value)}
          />
        </label>
      )}
      {status && status !== "online" && (
        <div role="status" className="qx-message">
          {t(`collaboration.${status}`)}
          {conflict && (
            <div className="qx-row">
              <button type="button" onClick={() => download(api)}>
                {t("collaboration.download")}
              </button>
              <button type="button" onClick={start}>
                {t("collaboration.join")}
              </button>
            </div>
          )}
        </div>
      )}
      {api.overlay && createPortal(<Frames people={peers} />, api.overlay)}
    </section>
  );
}
