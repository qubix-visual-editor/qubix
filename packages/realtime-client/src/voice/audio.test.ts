// @vitest-environment happy-dom
import type { RemoteTrack } from "livekit-client";
import { expect, it, vi } from "vitest";
import { createVoiceAudio } from "./audio";

it("mutes new tracks and detaches replaced and remaining elements", () => {
  const audio = createVoiceAudio();

  const track = {
    attach: () => document.createElement("audio"),
    detach: vi.fn(),
    setVolume: vi.fn(),
  };

  audio.setDeafened(true);
  audio.attach(track as unknown as RemoteTrack, "one");

  const first = document.querySelector("audio")!;

  expect(first.muted).toBe(true);
  expect(track.setVolume).toHaveBeenLastCalledWith(0);
  audio.setDeafened(false);
  expect(first.muted).toBe(false);
  expect(track.setVolume).toHaveBeenLastCalledWith(1);
  audio.attach(track as unknown as RemoteTrack, "one");
  expect(first.isConnected).toBe(false);
  audio.clear();
  expect(track.detach).toHaveBeenCalledTimes(2);
  expect(document.querySelector("audio")).toBeNull();
});
