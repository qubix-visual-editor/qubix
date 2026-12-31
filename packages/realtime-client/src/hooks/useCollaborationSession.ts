import { t } from "@qubix-editor/locale";
import { useLayoutEffect, useRef, useState } from "react";
import type { Repair } from "../session/repair";
import { startSession } from "../session/startSession";
import type { PanelProps, Peer, Profile, Status } from "../types";
import { readSetting, remember } from "./storage";

export function useCollaborationSession(
  { api, room, endpoint, initialPage, autoJoinToken, autoJoinFailureMessage }: PanelProps,
  user: Profile,
) {
  const tokenKey = "qubix.token:" + endpoint;
  const [token, setToken] = useState(() => autoJoinToken || readSetting(tokenKey));
  const [status, setStatus] = useState<Status>();
  const [repair, setRepair] = useState<Repair>();
  const [peers, setPeers] = useState<Peer[]>([]);
  const { setPresence } = api;

  useLayoutEffect(() => {
    if (!setPresence) {
      return;
    }

    if (status === "online") {
      setPresence({ state: status, count: peers.length + 1 });
    } else if (status === "connecting" || status === "offline") {
      setPresence({ state: status });
    } else if (status === "changed" || status === "invalid") {
      setPresence({ state: "paused" });
    } else {
      setPresence(undefined);
    }

    return () => setPresence(undefined);
  }, [setPresence, status, peers.length]);

  const session = useRef<ReturnType<typeof startSession> | null>(null);

  useLayoutEffect(
    () => () => {
      session.current?.close();
      session.current = null;
    },
    [],
  );

  useLayoutEffect(() => {
    session.current?.update({ ...user, selectedIds: api.selectedIds });
  }, [user, api.selectedIds]);

  function leave() {
    session.current?.close();
    session.current = null;
    setPeers([]);
    setStatus(undefined);
  }

  function join() {
    leave();
    setStatus("connecting");

    const key = token.trim();

    session.current = startSession(
      api,
      { endpoint, room, token: key, initialPage },
      { ...user, selectedIds: api.selectedIds },
      (next) => {
        if (!autoJoinToken && next === "online") {
          remember(tokenKey, key);
        }

        if (!autoJoinToken && next === "revoked") {
          if (readSetting(tokenKey) === key) {
            remember(tokenKey, "");
          }

          setToken("");
        }

        if (
          autoJoinToken &&
          autoJoinFailureMessage &&
          [
            "roomFull",
            "roomLimit",
            "error",
            "denied",
            "revoked",
            "licenseOffline",
            "licenseExpired",
          ].includes(next)
        ) {
          api.notify(next === "error" ? autoJoinFailureMessage : t(`collaboration.${next}`));
        }

        setStatus(next);
      },
      setPeers,
      setRepair,
    );
  }

  // Only the initial mount should connect. Profile updates and Leave must not rejoin.
  const [initialJoin] = useState(() => (autoJoinToken ? join : null));

  useLayoutEffect(() => {
    if (!initialJoin) {
      return;
    }

    let cancelled = false;

    queueMicrotask(() => {
      if (!cancelled) {
        initialJoin();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [initialJoin]);

  function changeToken(value: string) {
    setStatus(undefined);
    setToken(value);
  }

  return {
    repair,
    status,
    peers,
    token,
    changeToken,
    join,
    leave,
    voiceSeat: () => session.current?.voiceSeat(),
    setVoiceId(voiceId?: string) {
      session.current?.setVoiceId(voiceId);
    },
  };
}
