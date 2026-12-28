import { t } from "@qubix-editor/locale";
import { label } from "../session/presence";
import type { Profile, Peer } from "../types";

function Avatar({ user }: { user: Profile }) {
  return (
    <span className="qx-avatar" title={label(user)} style={{ background: user.color }}>
      {user.agent ? "🤖" : Array.from(user.name.trim())[0]?.toUpperCase() || user.emoji}
    </span>
  );
}

export function Participants({
  user,
  peers,
  edit,
}: {
  user: Profile;
  peers: Peer[];
  edit: () => void;
}) {
  return (
    <>
      <button
        className="qx-settings"
        type="button"
        onClick={edit}
        title={t("collaboration.settings")}
      >
        <Avatar user={user} />
        {t("collaboration.you")}
      </button>
      <div className="qx-avatars">
        {peers.map((peer) => (
          <Avatar key={peer.id} user={peer} />
        ))}
      </div>
    </>
  );
}
