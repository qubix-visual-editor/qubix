export type ConnectionOptions = { endpoint: string; room: string; token: string };

export class AccessDenied extends Error {}

export class SessionChanged extends Error {}

export function endpointBase(endpoint: string) {
  const base = endpoint.replace(/\/+$/, "");

  return /^https?:\/\/[^/]+$/i.test(base) ? base + "/collaboration" : base || "/collaboration";
}

export async function available(endpoint: string, signal: AbortSignal) {
  try {
    const response = await fetch(endpoint + "/health", {
      signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]),
      cache: "no-store",
    });

    return response.ok && (await response.json()).ok === true;
  } catch {
    return false;
  }
}

export function socketUrl(endpoint: string) {
  const url = new URL(endpoint, location.href);

  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";

  return url.href;
}

export async function resolveSession(
  { endpoint, room, token }: ConnectionOptions,
  signal: AbortSignal,
  seed: () => Uint8Array,
  previous?: string,
) {
  const path = endpoint + "/session?room=" + encodeURIComponent(room);

  async function request(body?: Uint8Array) {
    const headers = new Headers({ Authorization: "Bearer " + token });

    if (body) {
      headers.set("Content-Type", "application/octet-stream");
    }

    const response = await fetch(path, {
      headers,
      method: body ? "POST" : "GET",
      body: body && new Uint8Array(body),
      cache: "no-store",
      signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
    });

    if (response.status === 401 || response.status === 403) {
      throw new AccessDenied();
    }

    if (!response.ok) {
      throw new Error("Session request failed");
    }

    const result = await response.json();

    if (typeof result.id !== "string" && (body || result.id !== null)) {
      throw new Error("Invalid session response");
    }

    return result as { id: string | null; created?: boolean };
  }

  const existing = await request();

  if (existing.id) {
    if (previous && previous !== existing.id) {
      throw new SessionChanged();
    }

    return existing.id;
  }

  signal.throwIfAborted();

  const next = await request(seed());

  // A different client can win the race between GET and POST.
  if (previous && !next.created && next.id !== previous) {
    throw new SessionChanged();
  }

  return next.id!;
}
