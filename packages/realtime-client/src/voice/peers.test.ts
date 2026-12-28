import { expect, it } from "vitest";
import { peerVoice } from "./peers";

const peer = {
  id: 2,
  name: "Ada",
  emoji: "🦊",
  color: "#7c3aed",
  selectedIds: [],
};

it("shows mute until LiveKit reports the peer and ignores agents", () => {
  const voices = new Map([["peer-voice", { isSpeaking: true, isMuted: false }]]);

  expect(peerVoice({ ...peer, voiceId: "pending" }, voices)).toEqual({
    isSpeaking: false,
    isMuted: true,
  });
  expect(peerVoice({ ...peer, voiceId: "peer-voice" }, voices)).toEqual({
    isSpeaking: true,
    isMuted: false,
  });
  expect(peerVoice({ ...peer, agent: true, voiceId: "peer-voice" }, voices)).toBeUndefined();
  expect(peerVoice(peer, voices)).toBeUndefined();
});
