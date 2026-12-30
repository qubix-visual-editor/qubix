import * as Y from "yjs";
import { codec } from "./document";

export type Position = "start" | "end" | "newParagraph";

function target(xml: Y.XmlFragment, position: Position) {
  const start = position === "start";
  const edge = xml.length && xml.get(start ? 0 : xml.length - 1);

  if (
    position !== "newParagraph" &&
    edge instanceof Y.XmlElement &&
    (edge.nodeName === "paragraph" || edge.nodeName === "heading")
  ) {
    const child = edge.length && edge.get(start ? 0 : edge.length - 1);

    if (child instanceof Y.XmlText) {
      return child;
    }

    const text = new Y.XmlText();

    edge.insert(start ? 0 : edge.length, [text]);

    return text;
  }

  const paragraph = new Y.XmlElement("paragraph");
  const text = new Y.XmlText();

  paragraph.insert(0, [text]);
  xml.insert(start ? 0 : xml.length, [paragraph]);

  return text;
}

// Keep the caret attached to the last inserted character across peer edits.
export function createInsertion(xml: Y.XmlFragment, position: Position) {
  let text: Y.XmlText | undefined;
  let caret: Y.RelativePosition | undefined;

  function append(chunk: string) {
    const doc = xml.doc;

    if (!doc) {
      throw new Error("Missing rich text document");
    }

    doc.transact(() => {
      for (const [index, line] of chunk.split("\n").entries()) {
        if (!text || index > 0) {
          text = target(xml, index > 0 ? "newParagraph" : position);

          const at = position === "start" ? 0 : text.length;

          caret = Y.createRelativePositionFromTypeIndex(text, at, at ? -1 : 0);
        }

        const point = caret && Y.createAbsolutePositionFromRelativePosition(caret, doc);

        if (!point || point.type !== text) {
          throw new Error("Typing target was removed");
        }

        if (line) {
          text.insert(point.index, line, {});
          caret = Y.createRelativePositionFromTypeIndex(text, point.index + line.length, -1);
        }
      }
    });

    return caret;
  }

  return append;
}

// Validate the final content on an isolated fragment before sending the first chunk.
export function preview(xml: Y.XmlFragment, position: Position, text: string) {
  const doc = new Y.Doc();

  try {
    const copy = xml.clone();

    doc.getMap().set("preview", copy);
    createInsertion(copy, position)(text);

    return codec.read(copy);
  } finally {
    doc.destroy();
  }
}
