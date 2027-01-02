import { useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { builtInCatalog, createQubix } from "@qubix-editor/react/runtime";

import { collaboration, initialPage, uploadFile } from "./shared";

const Collaboration = lazy(async () => ({
  default: (await import("@qubix-editor/realtime-client")).Collaboration,
}));
const qubix = createQubix({ catalog: builtInCatalog });

export function Demo() {
  const room = collaboration;
  const [page, setPage] = useState(initialPage);

  return (
    <qubix.Page config={page} onChange={setPage}>
      <qubix.Editor
        uploadFile={uploadFile}
        collaboration={
          room
            ? (api) => (
                <Suspense fallback={null}>
                  <Collaboration api={api} {...room} />
                </Suspense>
              )
            : undefined
        }
      />
    </qubix.Page>
  );
}

createRoot(document.querySelector("main")!).render(<Demo />);
