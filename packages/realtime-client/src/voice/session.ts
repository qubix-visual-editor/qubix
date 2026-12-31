import { LicenseLimit, type ConnectionOptions } from "../api/network";
import { createVoiceAudio } from "./audio";
import { createCredentials, refreshMs } from "./credentials";
import { voicePeers } from "./peers";
import type { VoiceSnapshot } from "./types";

type LiveKit = typeof import("livekit-client");

type Events = {
  onChange: (snapshot: VoiceSnapshot) => void;
  onStopped: () => void;
  signal?: AbortSignal;
};

export async function startVoice(
  options: ConnectionOptions,
  setVoiceId: (voiceId?: string) => void,
  events: Events,
  load: () => Promise<LiveKit> = () => import("livekit-client"),
) {
  const livekit = await load();

  events.signal?.throwIfAborted();

  const room = new livekit.Room();
  const audio = createVoiceAudio();
  const controller = new AbortController();
  const credentials = createCredentials(options, controller.signal);

  let identity: string | undefined;
  let muted = true;

  let deafened = false;

  let closed = false;

  let refresh: ReturnType<typeof setInterval> | undefined;

  function snapshot(): VoiceSnapshot {
    return {
      joined: !closed && room.state === livekit.ConnectionState.Connected,
      muted,
      deafened,
      identity,
      peers: voicePeers(room),
    };
  }

  function publish() {
    if (!closed) {
      events.onChange(snapshot());
    }
  }

  async function renew() {
    try {
      await credentials();
    } catch (error) {
      // A license pause blocks new joins. Keep this established call alive.
      if (error instanceof LicenseLimit && room.state === livekit.ConnectionState.Connected) {
        return;
      }

      await stop();
    }
  }

  async function stop() {
    if (closed) {
      return;
    }

    closed = true;
    events.signal?.removeEventListener("abort", cancel);
    controller.abort();
    clearInterval(refresh);
    setVoiceId(undefined);
    audio.clear();
    events.onStopped();
    await room.disconnect();
  }

  function cancel() {
    void stop();
  }

  events.signal?.addEventListener("abort", cancel);
  room
    .on(livekit.RoomEvent.ParticipantConnected, publish)
    .on(livekit.RoomEvent.ParticipantDisconnected, publish)
    .on(livekit.RoomEvent.ActiveSpeakersChanged, publish)
    .on(livekit.RoomEvent.TrackMuted, publish)
    .on(livekit.RoomEvent.TrackUnmuted, publish)
    .on(livekit.RoomEvent.TrackSubscribed, (track, publication) => {
      if (!closed && track.kind === livekit.Track.Kind.Audio) {
        audio.attach(track, publication.trackSid);
      }

      publish();
    })
    .on(livekit.RoomEvent.TrackUnsubscribed, (_track, publication) => {
      audio.detach(publication.trackSid);
      publish();
    })
    .on(livekit.RoomEvent.Reconnecting, () => {
      void renew();
    })
    // The SDK handles transient reconnects. A final disconnect ends this session.
    .on(livekit.RoomEvent.Disconnected, cancel);

  try {
    const issued = await credentials();

    controller.signal.throwIfAborted();
    await room.connect(issued.url, issued.token);
    controller.signal.throwIfAborted();
    identity = issued.identity;
    setVoiceId(identity);
    publish();
  } catch (error) {
    await stop();

    throw error;
  }

  refresh = setInterval(() => void renew(), refreshMs);

  return {
    stop,
    snapshot,
    async setMuted(next: boolean) {
      if (!next) {
        await room.startAudio().catch(() => undefined);
      }

      if (closed) {
        return;
      }

      await room.localParticipant.setMicrophoneEnabled(!next);
      muted = next;
      publish();
    },
    async startAudio() {
      await room.startAudio();
    },
    setDeafened(next: boolean) {
      deafened = next;
      audio.setDeafened(next);
      publish();
    },
  };
}
