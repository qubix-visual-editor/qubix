// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { startVoice } from "./session";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("joins muted, maps speaking state and clears voiceId before disconnect", async () => {
  const listeners = new Map<string, Function[]>();
  const local = {
    identity: "local-id",
    isSpeaking: false,
    isMicrophoneEnabled: false,
    setMicrophoneEnabled: vi.fn(async (enabled: boolean) => {
      local.isMicrophoneEnabled = enabled;
    }),
  };
  const remote = {
    identity: "peer-id",
    isSpeaking: true,
    isMicrophoneEnabled: false,
    audioTrackPublications: new Map(),
  };
  const room = {
    state: "connected",
    engine: {},
    localParticipant: local,
    remoteParticipants: new Map([["peer-id", remote]]),
    on(event: string, handler: Function) {
      listeners.set(event, [...(listeners.get(event) ?? []), handler]);

      return room;
    },
    connect: vi.fn(async () => undefined),
    disconnect: vi.fn(),
    startAudio: vi.fn(async () => undefined),
  };
  const fetch = vi.fn(async () =>
    Response.json({ url: "wss://livekit.example", token: "jwt", identity: "local-id" }),
  );

  vi.stubGlobal("fetch", fetch);

  const setVoiceId = vi.fn();
  const changes: unknown[] = [];
  const session = await startVoice(
    { endpoint: "/realtime", room: "page", token: "project" },
    setVoiceId,
    { onChange: (snapshot) => changes.push(snapshot), onStopped: vi.fn() },
    async () =>
      ({
        Room: class {
          constructor() {
            return room;
          }
        },
        RoomEvent: {
          ParticipantConnected: "participantConnected",
          ParticipantDisconnected: "participantDisconnected",
          ActiveSpeakersChanged: "activeSpeakersChanged",
          TrackMuted: "trackMuted",
          TrackUnmuted: "trackUnmuted",
          TrackSubscribed: "trackSubscribed",
          TrackUnsubscribed: "trackUnsubscribed",
          Reconnecting: "reconnecting",
          Disconnected: "disconnected",
        },
        ConnectionState: { Connected: "connected" },
        Track: { Kind: { Audio: "audio" } },
      }) as never,
  );

  expect(room.connect).toHaveBeenCalledWith("wss://livekit.example", "jwt");
  expect(local.setMicrophoneEnabled).not.toHaveBeenCalled();
  expect(setVoiceId).toHaveBeenCalledWith("local-id");
  expect(session.snapshot().muted).toBe(true);
  expect(session.snapshot().peers.get("peer-id")).toEqual({ isSpeaking: true, isMuted: true });

  await session.setMuted(false);
  expect(local.setMicrophoneEnabled).toHaveBeenCalledWith(true);

  listeners.get("disconnected")![0]();
  await vi.waitFor(() => expect(room.disconnect).toHaveBeenCalledOnce(), { timeout: 200 });
  expect(fetch).toHaveBeenCalledOnce();
  await session.stop();
  expect(setVoiceId).toHaveBeenLastCalledWith(undefined);
  expect(setVoiceId.mock.invocationCallOrder.at(-1)!).toBeLessThan(
    room.disconnect.mock.invocationCallOrder[0],
  );
});

it("renews the LiveKit token while the voice session stays active", async () => {
  vi.useFakeTimers();

  const room = {
    state: "connected",
    engine: {} as { token?: string },
    localParticipant: {
      identity: "local-id",
      isSpeaking: false,
      isMicrophoneEnabled: false,
      setMicrophoneEnabled: vi.fn(),
    },
    remoteParticipants: new Map(),
    on() {
      return room;
    },
    connect: vi.fn(async () => undefined),
    disconnect: vi.fn(),
  };
  const bodies: unknown[] = [];
  const fetch = vi.fn(async (_url: string, init?: RequestInit) => {
    bodies.push(init?.body ? JSON.parse(String(init.body)) : undefined);

    return Response.json({ url: "wss://livekit.example", token: "jwt", identity: "local-id" });
  });

  vi.stubGlobal("fetch", fetch);

  const session = await startVoice(
    { endpoint: "/realtime", room: "page", token: "project" },
    vi.fn(),
    { onChange: vi.fn(), onStopped: vi.fn() },
    async () =>
      ({
        Room: class {
          constructor() {
            return room;
          }
        },
        RoomEvent: {
          ParticipantConnected: "participantConnected",
          ParticipantDisconnected: "participantDisconnected",
          ActiveSpeakersChanged: "activeSpeakersChanged",
          TrackMuted: "trackMuted",
          TrackUnmuted: "trackUnmuted",
          TrackSubscribed: "trackSubscribed",
          TrackUnsubscribed: "trackUnsubscribed",
          Reconnecting: "reconnecting",
          Disconnected: "disconnected",
        },
        ConnectionState: { Connected: "connected" },
        Track: { Kind: { Audio: "audio" } },
      }) as never,
  );

  expect(fetch).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(8 * 60 * 1000);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(bodies[1]).toEqual({ token: "jwt" });
  expect(room.engine.token).toBeUndefined();

  await session.stop();
});

it("preserves an active call on a license pause and stops on project denial", async () => {
  vi.useFakeTimers();

  const room = {
    state: "connected",
    engine: {},
    localParticipant: {
      identity: "local-id",
      isSpeaking: false,
      isMicrophoneEnabled: false,
      setMicrophoneEnabled: vi.fn(),
    },
    remoteParticipants: new Map(),
    on() {
      return room;
    },
    connect: vi.fn(async () => undefined),
    disconnect: vi.fn(),
  };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ url: "wss://livekit.example", token: "jwt", identity: "local-id" }),
    )
    .mockResolvedValueOnce(Response.json({ error: "draining" }, { status: 402 }))
    .mockResolvedValueOnce(new Response(null, { status: 403 }));

  vi.stubGlobal("fetch", fetch);

  const setVoiceId = vi.fn();
  const onStopped = vi.fn();

  await startVoice(
    { endpoint: "/realtime", room: "page", token: "project" },
    setVoiceId,
    { onChange: vi.fn(), onStopped },
    async () =>
      ({
        Room: class {
          constructor() {
            return room;
          }
        },
        RoomEvent: {
          ParticipantConnected: "participantConnected",
          ParticipantDisconnected: "participantDisconnected",
          ActiveSpeakersChanged: "activeSpeakersChanged",
          TrackMuted: "trackMuted",
          TrackUnmuted: "trackUnmuted",
          TrackSubscribed: "trackSubscribed",
          TrackUnsubscribed: "trackUnsubscribed",
          Reconnecting: "reconnecting",
          Disconnected: "disconnected",
        },
        ConnectionState: { Connected: "connected" },
        Track: { Kind: { Audio: "audio" } },
      }) as never,
  );

  await vi.advanceTimersByTimeAsync(8 * 60 * 1000);
  expect(room.disconnect).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(8 * 60 * 1000);
  expect(JSON.parse(fetch.mock.calls[2][1].body).token).toBeUndefined();
  expect(onStopped).toHaveBeenCalled();
  expect(setVoiceId).toHaveBeenLastCalledWith(undefined);
  expect(room.disconnect).toHaveBeenCalled();
});
