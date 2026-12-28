import { HocuspocusProvider } from "@hocuspocus/provider";
import type * as Y from "yjs";
import { socketUrl, type ConnectionOptions } from "../api/network";
import type { Guest, Peer } from "../types";
import { publish, readPeers } from "./presence";

type ConnectionEvents = {
  onRejected: (reason: string) => void;
  onRevoked: () => void;
  onOffline: () => void;
  onSync: (provider: HocuspocusProvider) => void;
  onPeers: (peers: Peer[]) => void;
};

export function openConnection(
  options: ConnectionOptions,
  id: string,
  document: Y.Doc,
  guest: Guest,
  events: ConnectionEvents,
) {
  const controller = new AbortController();

  const { signal } = controller;

  let seat: string | undefined;
  let initialized = false;

  function refreshPeers() {
    if (initialized && !signal.aborted) {
      events.onPeers(readPeers(provider));
    }
  }

  const provider = new HocuspocusProvider({
    url: socketUrl(options.endpoint),
    name: id,
    token: options.token,
    document,
    onStateless({ payload }) {
      if (payload.startsWith("voice-seat:")) {
        seat = payload.slice("voice-seat:".length);
      }
    },
    onAuthenticationFailed({ reason }) {
      if (!signal.aborted) {
        events.onRejected(reason);
      }
    },
    onClose({ event }) {
      if (!signal.aborted && event.reason === "token-revoked") {
        events.onRevoked();
      }
    },
    onDisconnect() {
      seat = undefined;

      if (!signal.aborted) {
        events.onOffline();
      }
    },
    onSynced({ state }) {
      if (state && !signal.aborted) {
        events.onSync(provider);
        refreshPeers();
      }
    },
    onAwarenessChange: refreshPeers,
  });

  window.addEventListener(
    "offline",
    () => {
      provider.disconnect();
      events.onOffline();
    },
    { signal },
  );

  window.addEventListener("online", () => void provider.connect(), { signal });
  initialized = true;
  publish(provider, guest);

  return {
    voiceSeat: () => seat,
    update(next: Guest) {
      publish(provider, next);
    },
    setVoiceId(voiceId?: string) {
      provider.setAwarenessField("voiceId", voiceId);
    },
    close() {
      controller.abort();

      if (provider.isAuthenticated) {
        provider.sendStateless("leave");
      }

      provider.destroy();
    },
  };
}
