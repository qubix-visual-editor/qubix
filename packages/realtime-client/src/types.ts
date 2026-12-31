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
  | "licenseExpired"
  | "licenseOffline"
  | "roomLimit"
  | "roomFull"
  | "denied";

export type CollaborationProps = {
  api: Api;
  room: string;
  endpoint?: string;
  /** Join on mount without reading or persisting a personal project token. */
  autoJoinToken?: string;
  autoJoinFailureMessage?: string;
  /** Seed new rooms from this page and stop reconnecting when the previous room expires. */
  initialPage?: ReturnType<Api["getConfig"]>;
};

export type PanelProps = CollaborationProps & { endpoint: string };

export type Profile = { agent?: boolean; name: string; emoji: string; color: string };

export type Guest = Profile & { selectedIds: string[] };

export type Peer = Guest & { id: number; voiceId?: string };

export type VoicePeer = { isSpeaking: boolean; isMuted: boolean };
