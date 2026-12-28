import { requestVoice, type ConnectionOptions } from "../api/network";

// Recheck project access before the server's 12-minute token expires.
// LiveKit manages its own reconnect token through the signaling connection.
export const refreshMs = 8 * 60 * 1000;

export function createCredentials(options: ConnectionOptions, signal: AbortSignal) {
  let token: string | undefined;
  let pending: ReturnType<typeof requestVoice> | undefined;

  return function credentials() {
    pending ??= requestVoice(options, token, signal)
      .then((issued) => {
        token = issued.token;

        return issued;
      })
      .finally(() => {
        pending = undefined;
      });

    return pending;
  };
}
