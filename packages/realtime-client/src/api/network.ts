export type ConnectionOptions = {
  endpoint: string;
  room: string;
  token: string;
  voiceSeat?: () => string | undefined;
};

export class AccessDenied extends Error {}

export class LicenseLimit extends Error {
  readonly unavailable: boolean;

  constructor(unavailable: boolean) {
    super("License restriction");
    this.unavailable = unavailable;
  }
}

export class RoomLimit extends Error {}

export class SessionChanged extends Error {}

export function endpointBase(endpoint: string) {
  const base = endpoint.replace(/\/+$/, "");

  return /^https?:\/\/[^/]+$/i.test(base) ? base + "/realtime" : base || "/realtime";
}

export async function health(endpoint: string, signal: AbortSignal) {
  try {
    const response = await fetch(endpoint + "/health", {
      signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]),
      cache: "no-store",
    });

    if (!response.ok) {
      return { ok: false, voice: false };
    }

    const body = await response.json();

    return { ok: body.ok === true, voice: body.ok === true && body.voice === true };
  } catch {
    return { ok: false, voice: false };
  }
}

export async function available(endpoint: string, signal: AbortSignal) {
  return (await health(endpoint, signal)).ok;
}

export async function requestVoice(
  { endpoint, room, token, voiceSeat }: ConnectionOptions,
  previous?: string,
  signal?: AbortSignal,
) {
  const response = await fetch(endpoint + "/voice?room=" + encodeURIComponent(room), {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token: previous, seat: voiceSeat?.() }),
    cache: "no-store",
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(10000)])
      : AbortSignal.timeout(10000),
  });

  if (response.status === 401 || response.status === 403) {
    throw new AccessDenied();
  }

  if (response.status === 402) {
    throw new LicenseLimit((await response.json()).error === "unavailable");
  }

  if (!response.ok) {
    throw new Error("Voice request failed");
  }

  const result = await response.json();

  if (
    typeof result.url !== "string" ||
    typeof result.token !== "string" ||
    typeof result.identity !== "string"
  ) {
    throw new Error("Invalid voice response");
  }

  return result as { url: string; token: string; identity: string };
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

    if (response.status === 402) {
      const body = await response.json();

      throw new LicenseLimit(body.error === "unavailable");
    }

    if (response.status === 429) {
      throw new RoomLimit();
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
