import { getSchema } from "@tiptap/core";
import { DOMParser as Parser, DOMSerializer } from "@tiptap/pm/model";
import { prosemirrorToYXmlFragment, yXmlFragmentToProseMirrorRootNode } from "@tiptap/y-tiptap";
import type { Api } from "../types";
import type { TextCodec } from "./codec";

export function textCodec(
  tools: Awaited<ReturnType<Api["loadRichText"]>>,
  dom: Document = document,
): TextCodec {
  const schema = getSchema(tools.extensions);

  const parser = Parser.fromSchema(schema);

  const serializer = DOMSerializer.fromSchema(schema);

  return {
    write(xml, html) {
      const root = dom.createElement("div");

      root.innerHTML = tools.sanitize(html);
      prosemirrorToYXmlFragment(parser.parse(root), xml);
    },
    read(xml) {
      const root = dom.createElement("div");

      root.append(
        serializer.serializeFragment(yXmlFragmentToProseMirrorRootNode(xml, schema).content, {
          document: dom,
        }),
      );

      return tools.sanitize(root.innerHTML);
    },
  };
}
