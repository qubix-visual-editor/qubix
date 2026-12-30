import { HocuspocusProvider } from "@hocuspocus/provider";
import WebSocket from "ws";
import * as Y from "yjs";
import { endpointBase } from "../../realtime-client/src/api/network";

const LOOKUP_TIMEOUT_MS = 10_000;
const SYNC_TIMEOUT_MS = 12_000;
const ACK_TIMEOUT_MS = 5_000;

async function findRoom(link: string, endpoint: string, token: string) {
  const url = new URL(link);
  const room = url.searchParams.get("room");

  if (!room || !["https:", "http:"].includes(url.protocol)) {
    throw new Error("Copy the room link from Collaboration");
  }

  if (!token || !endpoint) {
    throw new Error("Configure QUBIX_TOKEN and QUBIX_ENDPOINT");
  }

  const base = new URL(endpointBase(endpoint));

  if (
    !["https:", "http:"].includes(base.protocol) ||
    base.search ||
    base.hash ||
    base.username ||
    base.password
  ) {
    throw new Error("Invalid QUBIX_ENDPOINT");
  }

  const response = await fetch(base.href + "/session?room=" + encodeURIComponent(room), {
    headers: { Origin: url.origin, Authorization: "Bearer " + token },
    redirect: "error",
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error("Room lookup failed: " + response.status);
  }

  const { id } = (await response.json()) as { id?: string };

  if (!id) {
    throw new Error("Open this page in the Qubix editor first");
  }

  base.protocol = base.protocol === "https:" ? "wss:" : "ws:";

  return { room, id, socket: base.href, origin: url.origin };
}

export async function openConnection(link: string, endpoint: string, token: string) {
  const { room, id, socket, origin } = await findRoom(link, endpoint, token);
  const doc = new Y.Doc();
  const ready = Promise.withResolvers<void>();
  const options = {
    url: socket,
    name: id,
    token,
    document: doc,
    WebSocketPolyfill: class extends WebSocket {
      constructor(address: string) {
        super(address, { origin });
      }
    },
    onAuthenticationFailed({ reason }: { reason: string }) {
      ready.reject(new Error(reason === "room-full" ? "Room full" : "Room access denied"));
    },
    onSynced({ state }: { state: boolean }) {
      if (state) {
        ready.resolve();
      }
    },
  };
  const provider = new HocuspocusProvider(options);

  function close() {
    if (provider.isAuthenticated) {
      provider.sendStateless("leave");
    }

    provider.destroy();
    doc.destroy();
  }

  const timer = setTimeout(() => ready.reject(new Error("Room sync timed out")), SYNC_TIMEOUT_MS);

  try {
    provider.setAwarenessField("clientType", "agent");

    await ready.promise;

    return { room, doc, provider, close };
  } catch (error) {
    close();

    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function waitForSync(provider: HocuspocusProvider) {
  const deadline = Date.now() + ACK_TIMEOUT_MS;

  while (provider.hasUnsyncedChanges && provider.synced && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 25));
  }

  if (!provider.synced || provider.hasUnsyncedChanges) {
    throw new Error("outcome_unknown: read the page before retrying");
  }
}
