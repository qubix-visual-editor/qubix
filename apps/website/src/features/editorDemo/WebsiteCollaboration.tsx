import { lazy, Suspense } from "react";
import type { QubixEditorProps } from "@qubix-editor/editor/runtime";

const HOSTED_COLLAB = "https://realtime.qubix-editor.dev";

const endpoint =
  import.meta.env.VITE_COLLAB_ENDPOINT?.trim() ||
  (import.meta.env.PROD ? HOSTED_COLLAB : "");

const Collaboration = endpoint
  ? lazy(async () => ({
      default: (await import("@qubix-editor/realtime-client")).Collaboration,
    }))
  : null;

export const websiteCollaboration: QubixEditorProps["collaboration"] = Collaboration
  ? (api) => (
      <Suspense fallback={null}>
        <Collaboration api={api} room="website" endpoint={endpoint} />
      </Suspense>
    )
  : undefined;
