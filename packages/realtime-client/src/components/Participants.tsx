import type { CSSProperties } from "react";
import { MicOff } from "lucide-react";
import { t } from "@qubix-editor/locale";
import { label } from "../session/presence";
import type { Profile, Peer, VoicePeer } from "../types";

function Avatar({ user, voice }: { user: Profile; voice?: VoicePeer }) {
  return (
    <span
      className="qx-avatar"
      title={label(user)}
      style={{ background: user.color, "--qx-voice": user.color } as CSSProperties}
      data-speaking={voice?.isSpeaking || undefined}
    >
      {user.agent ? "🤖" : Array.from(user.name.trim())[0]?.toUpperCase() || user.emoji}
      {voice?.isMuted && <MicOff className="qx-mute" size={10} aria-hidden />}
    </span>
  );
}

export function Participants({
  user,
  peers,
  edit,
  self,
  peerVoice,
}: {
  user: Profile;
  peers: Peer[];
  edit: () => void;
  self?: VoicePeer;
  peerVoice?: (peer: Peer) => VoicePeer | undefined;
}) {
  return (
    <>
      <button
        className="qx-settings"
        type="button"
        onClick={edit}
        title={t("collaboration.settings")}
      >
        <Avatar user={user} voice={self} />
        {t("collaboration.you")}
      </button>
      <div className="qx-avatars">
        {peers.map((peer) => (
          <Avatar key={peer.id} user={peer} voice={peer.agent ? undefined : peerVoice?.(peer)} />
        ))}
      </div>
    </>
  );
}
