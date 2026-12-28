import { useEffect, useState } from "react";
import { health } from "../api/network";

export function useServerAvailability(endpoint: string, online: boolean) {
  const [ready, setReady] = useState({ ok: false, voice: false });

  useEffect(() => {
    const controller = new AbortController();

    async function check() {
      const next = await health(endpoint, controller.signal);

      // A missed poll should not disconnect a healthy call.
      if (!controller.signal.aborted && next.ok) {
        setReady((current) => (current.ok && current.voice === next.voice ? current : next));
      }
    }

    void check();

    const timer = online ? setInterval(check, 15000) : undefined;

    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [endpoint, online]);

  return ready;
}
