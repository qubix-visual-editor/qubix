import { useLayoutEffect, useRef, useState } from "react";
import { startSession } from "../session/startSession";
import type { CollaborationProps, Peer, Profile, Status } from "../types";
import { readSetting, remember } from "./storage";

export function useCollaborationSession(
  { api, room, endpoint }: Required<CollaborationProps>,
  user: Profile,
) {
  const tokenKey = "qubix.token:" + endpoint;

  const [token, setToken] = useState(() => readSetting(tokenKey));
  const [status, setStatus] = useState<Status>();
  const [peers, setPeers] = useState<Peer[]>([]);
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
      { endpoint, room, token: key },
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
    );
  }

  function changeToken(value: string) {
    setStatus(undefined);
    setToken(value);
  }

  return { status, peers, token, changeToken, join, leave };
}
