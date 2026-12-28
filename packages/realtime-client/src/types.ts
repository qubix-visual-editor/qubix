import type { QubixEditorProps } from "@qubix-editor/editor/runtime";

export type Api = Parameters<NonNullable<QubixEditorProps["collaboration"]>>[0];

export type Status =
  | "connecting"
  | "online"
  | "offline"
  | "changed"
  | "invalid"
  | "error"
  | "revoked"
  | "denied";

export type CollaborationProps = { api: Api; room: string; endpoint?: string };

export type Profile = { agent?: boolean; name: string; emoji: string; color: string };

export type Guest = Profile & { selectedIds: string[] };

export type Peer = Guest & { id: number; voiceId?: string };

export type VoicePeer = { isSpeaking: boolean; isMuted: boolean };
