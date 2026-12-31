import {
  AudioLines,
  Headphones,
  Link,
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  VolumeX,
} from "lucide-react";
import { createPortal } from "react-dom";
import { t } from "@qubix-editor/locale";
import { endpointBase } from "../api/network";
import { download } from "../document/download";
import { useCollaborationSession } from "../hooks/useCollaborationSession";
import { useGuest } from "../hooks/useGuest";
import { useServerAvailability } from "../hooks/useServerAvailability";
import { useVoice } from "../hooks/useVoice";
import type { CollaborationProps, PanelProps } from "../types";
import { label } from "../session/presence";
import { peerVoice } from "../voice/peers";
import { RepairBlocks } from "./RepairBlocks";
import { Frames } from "./Frames";
import { Participants } from "./Participants";
import { TokenForm } from "./TokenForm";
import css from "./style.css?inline";

export function Collaboration({ endpoint = "/realtime", ...props }: CollaborationProps) {
  const base = endpointBase(endpoint);

  return <Panel key={JSON.stringify([base, props.room])} {...props} endpoint={base} />;
}

function Panel(props: PanelProps) {
  const { api } = props;
  const { user, editing, setEditing, rename } = useGuest();
  const { repair, status, peers, token, changeToken, join, leave, setVoiceId, voiceSeat } =
    useCollaborationSession(props, user);
  const ready = useServerAvailability(props.endpoint, status === "online");
  const voice = useVoice(
    { endpoint: props.endpoint, room: props.room, token, voiceSeat },
    status === "online" && ready.voice,
    setVoiceId,
    (error) => {
      const denied = error instanceof DOMException && error.name === "NotAllowedError";

      api.notify(t(denied ? "collaboration.micDenied" : "collaboration.voiceFailed"));
    },
  );

  function start() {
    setEditing(false);
    join();
  }

  function exit() {
    voice.leave();
    leave();
  }

  if (!ready.ok && !props.autoJoinToken) {
    return null;
  }

  const inactive =
    !status ||
    status === "licenseExpired" ||
    status === "licenseOffline" ||
    status === "roomFull" ||
    status === "roomLimit" ||
    status === "revoked" ||
    status === "denied" ||
    status === "error";
  const call = voice.voice;
  const self = call.joined
    ? {
        isSpeaking: call.peers.get(call.identity ?? "")?.isSpeaking ?? false,
        isMuted: call.muted,
      }
    : undefined;
  const speakers = peers.filter((peer) => peerVoice(peer, call.peers)?.isSpeaking).map(label);

  if (self?.isSpeaking) {
    speakers.unshift(t("collaboration.you"));
  }

  const speakerNames = speakers.join(", ");
  const micOn = call.joined && !call.muted;
  const micLabel = t(micOn ? "collaboration.mute" : "collaboration.unmute");
  const soundLabel = t(call.deafened ? "collaboration.undeafen" : "collaboration.deafen");
  const conflict = status === "changed" || status === "invalid";

  return (
    <section className="qx-guests" aria-label={t("collaboration.title")}>
      <style>{css}</style>
      {inactive ? (
        props.autoJoinToken ? (
          <button type="button" className="qx-leave" onClick={start}>
            {t("collaboration.join")}
          </button>
        ) : (
          <TokenForm token={token} onChange={changeToken} onStart={start} />
        )
      ) : (
        <div className="qx-session" data-in-call={call.joined || undefined}>
          <div className="qx-row qx-roster">
            <span
              role="status"
              title={t(`collaboration.${status}`)}
              aria-label={t(`collaboration.${status}`)}
              className="qx-status"
              data-status={status}
            />
            <Participants
              user={user}
              peers={peers}
              edit={() => setEditing(!editing)}
              self={self}
              peerVoice={call.joined ? (peer) => peerVoice(peer, call.peers) : undefined}
            />
          </div>
          <div className="qx-row qx-actions">
            {call.joined && (
              <span
                className="qx-speaker"
                data-active={speakerNames ? true : undefined}
                title={speakerNames || undefined}
              >
                <AudioLines size={16} aria-hidden />
                <span>{speakerNames || t("collaboration.voiceChat")}</span>
              </span>
            )}
            {status === "online" && ready.voice && (
              <>
                {!call.joined ? (
                  <button
                    type="button"
                    className="qx-leave qx-join-voice"
                    aria-label={t("collaboration.joinVoice")}
                    title={t("collaboration.joinVoice")}
                    onClick={() => void voice.join()}
                  >
                    <Headphones size={16} aria-hidden />
                    {t("collaboration.voiceChat")}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="qx-leave"
                      aria-label={micLabel}
                      title={micLabel}
                      onClick={() => void voice.toggleMute()}
                    >
                      {micOn ? <Mic size={16} /> : <MicOff size={16} />}
                    </button>
                    <button
                      type="button"
                      className="qx-leave"
                      aria-label={soundLabel}
                      title={soundLabel}
                      onClick={voice.toggleDeafened}
                    >
                      {call.deafened ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                    <button
                      type="button"
                      className="qx-leave qx-leave-voice"
                      aria-label={t("collaboration.leaveVoice")}
                      title={t("collaboration.leaveVoice")}
                      onClick={voice.leave}
                    >
                      <PhoneOff size={16} aria-hidden />
                    </button>
                  </>
                )}
                <span className="qx-action-divider" aria-hidden />
              </>
            )}
            {status === "online" && (
              <button
                type="button"
                className="qx-leave"
                aria-label={t("collaboration.copyRoom")}
                title={t("collaboration.copyRoom")}
                onClick={async () => {
                  const url = new URL(location.pathname, location.origin);

                  url.searchParams.set("room", props.room);

                  try {
                    await navigator.clipboard.writeText(url.href);
                    api.notify(t("collaboration.copied"));
                  } catch {
                    api.notify(t("collaboration.copyFailed"));
                  }
                }}
              >
                <Link size={14} />
              </button>
            )}
            <button
              type="button"
              className="qx-leave"
              title={t("collaboration.leaveSession")}
              onClick={exit}
            >
              {t("collaboration.leave")}
            </button>
          </div>
        </div>
      )}
      {repair && <RepairBlocks key={JSON.stringify(repair.blocks)} repair={repair} />}
      {editing && !inactive && (
        <label className="qx-row">
          {t("collaboration.name")}
          <input
            type="text"
            maxLength={40}
            placeholder={t("collaboration.guest")}
            value={user.name}
            onChange={(event) => rename(event.target.value)}
          />
        </label>
      )}
      {status && status !== "online" && (
        <div role="status" className="qx-message">
          {status === "error" && props.autoJoinToken && props.autoJoinFailureMessage
            ? props.autoJoinFailureMessage
            : t(`collaboration.${status}`)}
          {conflict && (
            <div className="qx-row">
              <button type="button" onClick={() => download(api)}>
                {t("collaboration.download")}
              </button>
              <button type="button" onClick={start}>
                {t("collaboration.join")}
              </button>
            </div>
          )}
        </div>
      )}
      {api.overlay &&
        createPortal(
          <Frames
            people={peers}
            peerVoice={call.joined ? (peer) => peerVoice(peer, call.peers) : undefined}
          />,
          api.overlay,
        )}
    </section>
  );
}
