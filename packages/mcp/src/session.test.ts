import { expect, it } from "vitest";
import * as Y from "yjs";
import { serializeCatalog } from "../../qubix/src/catalog/portable";
import { coreQubixNodesCatalog } from "../../qubix/src/integration/coreBlocks";
import { encodePage } from "../../realtime-client/src/document/codec";
import { codec } from "./document";

it("measures 100 serialized block definitions and the entire seed", () => {
  const items = Array.from({ length: 100 }, (_, i) => ({
    ...coreQubixNodesCatalog[i % 4],
    type: "custom" + i,
  }));
  const meta = serializeCatalog(items as Parameters<typeof serializeCatalog>[0]);
  const snapshot = encodePage({ version: "1", blocks: [], modals: {} }, codec, meta);
  const doc = new Y.Doc();

  Y.applyUpdate(doc, snapshot);
  expect(Object.keys(doc.getMap("__meta").get("catalog") as object)).toHaveLength(100);
  console.info(
    "100 components, catalog JSON and Yjs seed bytes",
    Buffer.byteLength(JSON.stringify(doc.getMap("__meta").toJSON())),
    snapshot.byteLength,
  );
  expect(snapshot.length).toBeLessThan(8 * 1024 * 1024);
  doc.destroy();
});
