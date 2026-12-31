import { t } from "@qubix-editor/locale";
import * as Y from "yjs";
import {
  AccessDenied,
  LicenseLimit,
  RoomLimit,
  SessionChanged,
  resolveSession,
  type ConnectionOptions,
} from "../api/network";
import { encodePage, nodes } from "../document/codec";
import { textCodec } from "../document/textCodec";
import type { Api, CollaborationProps, Guest, Peer, Status } from "../types";
import { openConnection } from "./connection";
import type { Repair } from "./repair";
import { createReplica } from "./replica";

export function startSession(
  api: Api,
  options: ConnectionOptions & Pick<CollaborationProps, "initialPage">,
  guest: Guest,
  report: (status: Status) => void,
  peers: (value: Peer[]) => void,
  onRepair?: (value: Repair | undefined) => void,
) {
  const controller = new AbortController();
  const { signal } = controller;

  let replica: ReturnType<typeof createReplica> | undefined;

  let connection: ReturnType<typeof openConnection> | undefined;

  let retry: ReturnType<typeof setTimeout> | undefined;

  let sessionId: string | undefined;

  let rejectedId: string | undefined;

  let self = guest;

  function close() {
    if (signal.aborted) {
      return;
    }

    controller.abort();
    clearTimeout(retry);

    connection?.close();
    replica?.dispose();
  }

  function stop(reason: Status) {
    if (signal.aborted) {
      return;
    }

    report(reason);
    peers([]);
    close();
  }

  function checkSelection() {
    const blocks = replica && nodes(replica.doc);

    if (blocks && self.selectedIds.some((id) => !blocks.has(id))) {
      api.notify(t("collaboration.deleted"));
    }
  }

  function offline() {
    report("offline");
    peers([]);
  }

  // A reconnect can outlive the room. Resolve a rejected UUID once per successful sync.
  function handleRejection(id: string) {
    if (sessionId !== id || rejectedId === id) {
      return stop("denied");
    }

    rejectedId = id;
    connection?.close();
    connection = undefined;
    void connect();
  }

  async function connect() {
    try {
      const codec = textCodec(await api.loadRichText());

      if (signal.aborted) {
        return;
      }

      const initial = api.getConfig();
      const id = await resolveSession(
        options,
        signal,
        () => {
          // A stale replica would merge its edits into the fresh room on WebSocket sync.
          if (replica && options.initialPage) {
            throw new SessionChanged();
          }

          return replica
            ? Y.encodeStateAsUpdate(replica.doc)
            : encodePage(options.initialPage ?? initial, codec, api.getMetadata?.());
        },
        sessionId,
      );

      if (signal.aborted) {
        return;
      }

      replica ??= createReplica(api, codec, () => stop("invalid"), checkSelection, onRepair);

      connection = openConnection(options, id, replica.doc, self, {
        onRejected: (reason) => {
          if (reason === "draining") {
            return stop("licenseExpired");
          }

          if (reason === "unavailable") {
            return stop("licenseOffline");
          }

          return reason === "room-full" ? stop("roomFull") : handleRejection(id);
        },
        onRevoked: () => stop("revoked"),
        onOffline: offline,
        onPeers: peers,
        onSync(provider) {
          // Never overwrite edits made while the first handshake was in flight.
          if (!sessionId && api.getConfig() !== initial) {
            return stop("changed");
          }

          rejectedId = undefined;
          sessionId = id;
          replica?.sync(provider);

          if (!signal.aborted) {
            report("online");
          }
        },
      });
    } catch (error) {
      if (signal.aborted) {
        return;
      }

      if (error instanceof LicenseLimit) {
        return stop(error.unavailable ? "licenseOffline" : "licenseExpired");
      }

      if (error instanceof RoomLimit) {
        return stop("roomLimit");
      }

      if (error instanceof AccessDenied) {
        return stop("denied");
      }

      if (error instanceof SessionChanged) {
        return stop("changed");
      }

      if (!sessionId) {
        return stop("error");
      }

      report("offline");
      retry = setTimeout(connect, 3000);
    }
  }

  void connect();

  return {
    close,
    update(next: Guest) {
      self = next;

      if (!signal.aborted) {
        connection?.update(next);
      }
    },
    voiceSeat: () => connection?.voiceSeat(),
    setVoiceId(voiceId?: string) {
      if (!signal.aborted) {
        connection?.setVoiceId(voiceId);
      }
    },
  };
}
