import { lazy, Suspense } from "react";
import type { QubixEditorProps } from "@qubix-editor/editor/runtime";

import type { WebsitePage } from "./demoPageConfig";

const HOSTED_COLLAB = "https://realtime.qubix-editor.dev";

const endpoint =
  import.meta.env.VITE_COLLAB_ENDPOINT?.trim() || (import.meta.env.PROD ? HOSTED_COLLAB : "");

const demoToken = import.meta.env.VITE_DEMO_TOKEN?.trim();
const Collaboration =
  endpoint && demoToken
    ? lazy(async () => ({
        default: (await import("@qubix-editor/realtime-client")).Collaboration,
      }))
    : null;

export function createWebsiteCollaboration(
  original: WebsitePage,
): QubixEditorProps["collaboration"] {
  return Collaboration
    ? (api) => (
        <Suspense fallback={null}>
          <Collaboration
            api={api}
            room="website"
            endpoint={endpoint}
            autoJoinToken={demoToken}
            autoJoinFailureMessage="Could not join the room. Keep editing on your own or try again."
            initialPage={original}
          />
        </Suspense>
      )
    : undefined;
}
