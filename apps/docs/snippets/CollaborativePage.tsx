import { useState } from "react";
import { coreQubixNodesCatalog } from "@qubix-editor/editor/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import { createQubix, withCatalogComponents } from "@qubix-editor/editor/runtime";
import { Collaboration } from "@qubix-editor/realtime-client";

const catalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});
const qubix = createQubix({ catalog });

const initial = qubix.validateConfig({
  blocks: [{
    ...qubix.createBlock("richText", {
      props: { content: "<p>Plan your next trip together.</p>" },
    }),
    id: "intro",
  }],
});

export default function App() {
  const [page, setPage] = useState(initial.success ? initial.data : null);
  if (!page) return <p>Invalid page configuration</p>;

  return (
    <qubix.Page config={page} onChange={setPage}>
      <qubix.Editor
        collaboration={(api) => (
          <Collaboration api={api} room="travel/home" />
        )}
      />
    </qubix.Page>
  );
}
