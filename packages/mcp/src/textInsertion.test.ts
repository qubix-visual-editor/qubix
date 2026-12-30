import { expect, it } from "vitest";
import * as Y from "yjs";
import { codec } from "./document";
import { createInsertion, preview } from "./textInsertion";

it("previews plain text without changing marks or the original document", () => {
  const doc = new Y.Doc();
  const xml = doc.getXmlFragment("test");

  codec.write(xml, "<p><strong>Hello</strong></p>");

  expect(preview(xml, "start", "Hi ")).toBe("<p>Hi <strong>Hello</strong></p>");
  expect(preview(xml, "end", " <b>&")).toBe("<p><strong>Hello</strong> &lt;b&gt;&amp;</p>");
  expect(codec.read(xml)).toBe("<p><strong>Hello</strong></p>");

  const append = createInsertion(xml, "newParagraph");

  append("👩‍💻\n");
  append("Hi");
  expect(codec.read(xml)).toBe("<p><strong>Hello</strong></p><p>👩‍💻</p><p>Hi</p>");
  xml.delete(1, 2);
  expect(() => append("lost")).toThrow("removed");
  doc.destroy();
});
