import type { Peer, VoicePeer } from "../types";

export function peerVoice(peer: Peer, voices: Map<string, VoicePeer>) {
  if (peer.agent || !peer.voiceId) {
    return;
  }

  return voices.get(peer.voiceId) ?? { isSpeaking: false, isMuted: true };
}

export function voicePeers(room: import("livekit-client").Room) {
  const peers = new Map<string, VoicePeer>();

  const participants = [room.localParticipant, ...room.remoteParticipants.values()];

  for (const participant of participants) {
    if (!participant.identity) {
      continue;
    }

    peers.set(participant.identity, {
      isSpeaking: participant.isSpeaking,
      isMuted: !participant.isMicrophoneEnabled,
    });
  }

  return peers;
}
