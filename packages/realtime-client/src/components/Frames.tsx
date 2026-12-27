import { label } from "../session/presence";
import type { Peer } from "../types";

export function Frames({ people }: { people: Peer[] }) {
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

    return (
      <div key={id} className="qx-peer" data-overlay-for={id} style={{ borderColor: first.color }}>
        <span style={{ background: first.color }}>
          {label(first)}
          {participants.length > 1 && " +" + (participants.length - 1)}
        </span>
      </div>
    );
  });
}
