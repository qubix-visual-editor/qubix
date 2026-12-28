import type { RemoteTrack } from "livekit-client";

export function createVoiceAudio() {
  const tracks = new Map<string, { track: RemoteTrack; element: HTMLMediaElement }>();

  let deafened = false;

  function applyVolume(track: RemoteTrack, element: HTMLMediaElement) {
    element.muted = deafened;

    if ("setVolume" in track && typeof track.setVolume === "function") {
      track.setVolume(deafened ? 0 : 1);
    }
  }

  function detach(sid: string) {
    const entry = tracks.get(sid);

    if (!entry) {
      return;
    }

    entry.track.detach(entry.element);
    entry.element.remove();
    tracks.delete(sid);
  }

  return {
    attach(track: RemoteTrack, sid: string) {
      detach(sid);

      const element = track.attach();

      element.autoplay = true;
      applyVolume(track, element);
      element.setAttribute("playsinline", "");
      element.hidden = true;
      document.body.appendChild(element);
      tracks.set(sid, { track, element });
      void element.play().catch(() => undefined);
    },
    detach,
    setDeafened(next: boolean) {
      deafened = next;

      for (const { track, element } of tracks.values()) {
        applyVolume(track, element);
      }
    },
    clear() {
      for (const sid of tracks.keys()) {
        detach(sid);
      }
    },
  };
}
