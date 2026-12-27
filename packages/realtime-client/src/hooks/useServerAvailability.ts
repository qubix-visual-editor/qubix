import { useEffect, useState } from "react";
import { available } from "../api/network";

export function useServerAvailability(endpoint: string) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    available(endpoint, controller.signal).then((ok) => {
      if (!controller.signal.aborted) {
        setReady(ok);
      }
    });

    return () => controller.abort();
  }, [endpoint]);

  return ready;
}
