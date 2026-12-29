import { useLayoutEffect, useRef, useState } from "react";
import type { Repair } from "../session/repair";
import { startSession } from "../session/startSession";
import type { PanelProps, Peer, Profile, Status } from "../types";
import { readSetting, remember } from "./storage";

export function useCollaborationSession(
  { api, room, endpoint, initialPage }: PanelProps,
  user: Profile,
) {
  const tokenKey = "qubix.token:" + endpoint;

  const [token, setToken] = useState(() => readSetting(tokenKey));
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
        if (next === "online") {
          remember(tokenKey, key);
        }

        if (next === "revoked") {
          if (readSetting(tokenKey) === key) {
            remember(tokenKey, "");
          }

          setToken("");
        }

        setStatus(next);
      },
      setPeers,
      setRepair,
    );
  }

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
