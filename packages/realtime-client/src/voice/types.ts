import type { VoicePeer } from "../types";

export type VoiceSnapshot = {
  joined: boolean;
  muted: boolean;
  deafened: boolean;
  identity?: string;
  peers: Map<string, VoicePeer>;
};
