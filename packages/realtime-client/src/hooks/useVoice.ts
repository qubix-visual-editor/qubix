import { useEffect, useRef, useState } from "react";
import type { ConnectionOptions } from "../api/network";
import { startVoice } from "../voice/session";
import type { VoiceSnapshot } from "../voice/types";

type Session = Awaited<ReturnType<typeof startVoice>>;
type Attempt = {
  controller: AbortController;
  pending?: Promise<Session | undefined>;
  session?: Session;
};

const idle: VoiceSnapshot = {
  joined: false,
  muted: true,
  deafened: false,
  peers: new Map(),
};

export function useVoice(
  options: ConnectionOptions,
  online: boolean,
  setVoiceId: (voiceId?: string) => void,
  onError: (error: unknown) => void,
) {
  const [voice, setVoice] = useState(idle);
  const active = useRef<Attempt | null>(null);

  function cancel() {
    const attempt = active.current;

    active.current = null;
    attempt?.controller.abort();
    void attempt?.session?.stop();
  }

  useEffect(() => {
    setVoice(idle);

    return cancel;
  }, [online, options.endpoint, options.room, options.token]);

  function connect() {
    if (!online) {
      return;
    }

    if (active.current) {
      return active.current.pending;
    }

    const attempt: Attempt = { controller: new AbortController() };

    active.current = attempt;

    function reset() {
      if (active.current !== attempt) {
        return;
      }

      active.current = null;
      setVoice(idle);
    }

    attempt.pending = startVoice(options, setVoiceId, {
      signal: attempt.controller.signal,
      onChange: (snapshot) => {
        if (active.current === attempt) {
          setVoice(snapshot);
        }
      },
      onStopped: reset,
    })
      .then(async (session) => {
        if (active.current !== attempt) {
          await session.stop();

          return;
        }

        attempt.session = session;

        return session;
      })
      .catch((error) => {
        reset();

        if (!attempt.controller.signal.aborted) {
          onError(error);
        }

        return undefined;
      });

    return attempt.pending;
  }

  async function join() {
    const current = await connect();

    if (current && current === active.current?.session) {
      await current.startAudio().catch(onError);
    }
  }

  async function toggleMute() {
    try {
      const current = active.current?.session;

      if (current) {
        await current.setMuted(!current.snapshot().muted);
      }
    } catch (error) {
      onError(error);
    }
  }

  function toggleDeafened() {
    const current = active.current?.session;

    if (current) {
      current.setDeafened(!current.snapshot().deafened);
    }
  }

  function leave() {
    cancel();
    setVoice(idle);
  }

  return { voice, join, toggleMute, toggleDeafened, leave };
}
