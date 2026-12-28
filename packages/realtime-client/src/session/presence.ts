import type { HocuspocusProvider } from "@hocuspocus/provider";
import { t } from "@qubix-editor/locale";

import type { Guest, Peer, Profile } from "../types";

export function label(guest: Profile) {
  return guest.name.trim() || t("collaboration.guest") + " " + guest.emoji;
}

export function publish(provider: HocuspocusProvider, guest: Guest) {
  provider.setAwarenessField("clientType", "browser");
  provider.setAwarenessField("guest", guest);
  provider.setAwarenessField("user", { name: label(guest), color: guest.color });
}

export function readPeers(provider: HocuspocusProvider): Peer[] {
  const awareness = provider.awareness;

  if (!awareness) {
    return [];
  }

  const peers: Peer[] = [];

  awareness.getStates().forEach((state, id) => {
    const guest = state.guest;

    if (
      id === awareness.clientID ||
      !guest ||
      typeof guest.name !== "string" ||
      typeof guest.emoji !== "string" ||
      typeof guest.color !== "string" ||
      !/^#[0-9a-f]{6}$/i.test(guest.color) ||
      !Array.isArray(guest.selectedIds)
    ) {
      return;
    }

    peers.push({
      id,
      ...(state.clientType === "agent" && { agent: true }),
      name: guest.name.slice(0, 40),
      emoji: guest.emoji.slice(0, 8),
      color: guest.color,
      selectedIds: guest.selectedIds
        .filter((value: unknown) => typeof value === "string")
        .slice(0, 100),
      ...(state.clientType !== "agent" &&
        typeof state.voiceId === "string" &&
        state.voiceId.length <= 64 && { voiceId: state.voiceId }),
    });
  });

  return peers;
}
