import * as Y from "yjs";
import { DOMParser as NodeParser } from "linkedom";
import { richTextExtensions } from "../../qubix/src/editor/inline-editing/richTextExtensions";
import { sanitizeRichTextHtml } from "../../qubix/src/document/sanitizeRichTextHtml";
import { textCodec } from "../../realtime-client/src/document/textCodec";
import { readPage, writePage } from "../../realtime-client/src/document/codec";

export { readPage, writePage };

const parser = new NodeParser() as unknown as DOMParser;
const dom = parser.parseFromString("<html><body></body></html>", "text/html");

export const codec = textCodec(
  { extensions: richTextExtensions, sanitize: (html) => sanitizeRichTextHtml(html, parser) },
  dom,
);

function syncChanges(source: Y.Doc, target: Y.Doc) {
  const changes = Y.encodeStateAsUpdate(source, Y.encodeStateVector(target));

  Y.applyUpdate(target, changes);
}

// Yjs doesn't roll back a throwing transaction. Encode into a private copy first.
export function createPageWriter(doc: Y.Doc) {
  let stage = new Y.Doc();

  function write(page: Parameters<typeof writePage>[1]) {
    try {
      syncChanges(doc, stage);
      writePage(stage, page, codec);
      syncChanges(stage, doc);
    } catch (error) {
      stage.destroy();
      stage = new Y.Doc();

      throw error;
    }
  }

  return { write, dispose: () => stage.destroy() };
}
