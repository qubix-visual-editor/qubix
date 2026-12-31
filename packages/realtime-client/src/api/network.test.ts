import { afterEach, expect, it, vi } from "vitest";
import {
  requestVoice,
  RoomLimit,
  LicenseLimit,
  AccessDenied,
  endpointBase,
  available,
  resolveSession,
  SessionChanged,
} from "./network";

const options = { endpoint: "/realtime", room: "a/b", token: "project-key" };
const signal = new AbortController().signal;

afterEach(() => {
  vi.unstubAllGlobals();
});

it("checks readiness without sending credentials or creating a room", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(new Response("<html/>"))
    .mockRejectedValueOnce(new Error("offline"));

  vi.stubGlobal("fetch", fetch);
  expect(await available(options.endpoint, signal)).toBe(true);
  expect(await available(options.endpoint, signal)).toBe(false);
  expect(await available(options.endpoint, signal)).toBe(false);

  for (const [url, init] of fetch.mock.calls) {
    expect(url).toBe("/realtime/health");
    expect(init.headers).toBeUndefined();
    expect(init.body).toBeUndefined();
  }
});

it("resumes the existing session without sending a seed", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ id: "old" }));

  vi.stubGlobal("fetch", fetch);

  const seed = vi.fn();

  expect(await resolveSession(options, signal, seed, "old")).toBe("old");
  expect(seed).not.toHaveBeenCalled();

  const [url, init] = fetch.mock.calls[0];

  expect(url).toBe("/realtime/session?room=a%2Fb");
  expect(init.headers.get("authorization")).toBe("Bearer project-key");
});

it("sends the open document after expiry and refuses a concurrent replacement", async () => {
  const seed = () => new Uint8Array([5, 6]);

  for (const created of [true, false]) {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ id: null }))
      .mockResolvedValueOnce(Response.json({ id: "new", created }));

    vi.stubGlobal("fetch", fetch);

    const result = resolveSession(options, signal, seed, "old");

    if (created) {
      await expect(result).resolves.toBe("new");
    } else {
      await expect(result).rejects.toThrow(SessionChanged);
    }

    expect(fetch.mock.calls[1][1].body).toEqual(seed());
  }
});

it("does not seed a forbidden or replaced session", async () => {
  const seed = vi.fn();
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 403 }))
    .mockResolvedValueOnce(Response.json({ id: "new" }));

  vi.stubGlobal("fetch", fetch);
  await expect(resolveSession(options, signal, seed)).rejects.toThrow(AccessDenied);
  await expect(resolveSession(options, signal, seed, "old")).rejects.toThrow(SessionChanged);
  expect(seed).not.toHaveBeenCalled();
});

it("accepts a server origin or a custom proxy prefix", () => {
  expect(endpointBase("https://collab.example/")).toBe("https://collab.example/realtime");
  expect(endpointBase("/api/realtime/")).toBe("/api/realtime");
});

it("reports a room quota separately from access denial", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ id: null }))
    .mockResolvedValueOnce(new Response(null, { status: 429 }));

  vi.stubGlobal("fetch", fetch);
  await expect(resolveSession(options, signal, () => new Uint8Array([1]))).rejects.toThrow(
    RoomLimit,
  );
});

it("uses the current private seat for both voice requests and renewals", async () => {
  const fetch = vi
    .fn()
    .mockImplementation(() =>
      Promise.resolve(Response.json({ token: "jwt", identity: "id", url: "ws://localhost" })),
    );

  vi.stubGlobal("fetch", fetch);

  const seat = { ...options, voiceSeat: () => "seat-key" };

  await requestVoice(seat);
  await requestVoice(seat, "jwt");
  expect(fetch.mock.calls.map(([, init]) => JSON.parse(init.body))).toEqual([
    { seat: "seat-key" },
    { seat: "seat-key", token: "jwt" },
  ]);
});

it.each(["draining", "unavailable"])("distinguishes %s from a bad project token", async (error) => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error }, { status: 402 })));

  const result = resolveSession(options, signal, vi.fn(), "old");

  await expect(result).rejects.toBeInstanceOf(LicenseLimit);
  await expect(result).rejects.toMatchObject({ unavailable: error === "unavailable" });
});
