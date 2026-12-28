import type { CSSProperties } from "react";
import { label } from "../session/presence";
import type { Peer, VoicePeer } from "../types";

export function Frames({
  people,
  peerVoice,
}: {
  people: Peer[];
  peerVoice?: (peer: Peer) => VoicePeer | undefined;
}) {
  const blocks = new Map<string, Peer[]>();

  for (const peer of people) {
    for (const id of new Set(peer.selectedIds)) {
      const participants = blocks.get(id) ?? [];

      participants.push(peer);
      blocks.set(id, participants);
    }
  }

  return Array.from(blocks, ([id, participants]) => {
    const first = participants[0];

    const speaking = participants.some((peer) => !peer.agent && peerVoice?.(peer)?.isSpeaking);

    return (
      <div
        key={id}
        className="qx-peer"
        data-overlay-for={id}
        data-speaking={speaking || undefined}
        style={{ borderColor: first.color, "--qx-voice": first.color } as CSSProperties}
      >
        <span style={{ background: first.color }}>
          {label(first)}
          {participants.length > 1 && " +" + (participants.length - 1)}
        </span>
      </div>
    );
  });
}
