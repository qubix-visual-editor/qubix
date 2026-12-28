import * as Y from "yjs";
import type { PageConfig, QubixNode } from "@qubix-editor/editor/validation";

import { packMetadata, type Metadata } from "./metadata";
import { decode, patch, type Fields, type RecordData } from "./fields";
import { assembleTree, ranks, type Entries, type Position } from "./ordering";

export type TextCodec = {
  write: (fragment: Y.XmlFragment, html: string) => void;
  read: (fragment: Y.XmlFragment) => string;
};

export const nodes = (doc: Y.Doc) => doc.getMap<Fields>("blocks");

export const fragment = (doc: Y.Doc, id: string) =>
  nodes(doc).get(id)?.get("rich") as Y.XmlFragment | undefined;

const readPosition = (fields: Fields) => fields.get("position") as Position;

function updateRichText(fields: Fields, props: RecordData, codec: TextCodec) {
  const { content, ...metadata } = props;

  const xml = fields.get("rich") as Y.XmlFragment | undefined;

  if (!xml) {
    const fragment = new Y.XmlFragment();

    fields.set("rich", fragment);
    codec.write(fragment, String(content ?? ""));
  } else if (codec.read(xml) !== content) {
    codec.write(xml, String(content ?? ""));
  }

  return metadata;
}

function writeBlocks(doc: Y.Doc, page: PageConfig, codec: TextCodec) {
  const blocksById = nodes(doc);

  const seen = new Set<string>();

  function visit(list: QubixNode[], parent: string | null, modal: string | null) {
    const order = ranks(
      list.map(({ id }) => {
        const fields = blocksById.get(id);

        const position = fields && readPosition(fields);

        return position && position.parent === parent && position.modal === modal
          ? position.order
          : undefined;
      }),
    );

    list.forEach(({ id, children, ...data }, index) => {
      seen.add(id);

      let fields = blocksById.get(id);

      if (!fields) {
        fields = new Y.Map();
        blocksById.set(id, fields);
      }

      const position = readPosition(fields);

      if (
        !position ||
        position.parent !== parent ||
        position.modal !== modal ||
        position.order !== order[index]
      ) {
        fields.set("position", { parent, modal, order: order[index] });
      }

      if (data.type === "richText") {
        data.props = updateRichText(fields, data.props, codec);
      } else if (fields.has("rich")) {
        fields.delete("rich");
      }

      patch(fields, { ...data, children: children ? [] : undefined });

      if (children) {
        visit(children, id, modal);
      }
    });
  }

  visit(page.blocks, null, null);

  for (const [id, modal] of Object.entries(page.modals)) {
    visit(modal.blocks, null, id);
  }

  for (const id of blocksById.keys()) {
    if (!seen.has(id)) {
      blocksById.delete(id);
    }
  }
}

export function writePage(doc: Y.Doc, page: PageConfig, codec: TextCodec, origin: unknown = null) {
  doc.transact(() => {
    const { version, blocks, modals, ...meta } = page;

    const root = doc.getMap("page");

    if (root.get("version") !== version) {
      root.set("version", version);
    }

    patch(root, {
      ...meta,
      modals: Object.fromEntries(
        Object.entries(modals).map(([id, modal]) => [
          id,
          { title: modal.title, width: modal.width },
        ]),
      ),
    });

    writeBlocks(doc, page, codec);
  }, origin);
}

export function readPage(doc: Y.Doc, codec: TextCodec): PageConfig {
  const root = doc.getMap("page");

  const page: PageConfig = {
    modals: {},
    ...decode(root),
    version: String(root.get("version")),
    blocks: [],
  };

  for (const modal of Object.values(page.modals)) {
    modal.blocks = [];
  }

  const entries: Entries = new Map();

  nodes(doc).forEach((fields, id) => {
    const block = { ...decode(fields), id } as QubixNode;

    if (block.children) {
      block.children = [];
    }

    const xml = fragment(doc, id);

    if (xml) {
      block.props = { ...block.props, content: codec.read(xml) };
    }

    entries.set(id, { block, position: { ...readPosition(fields) } });
  });

  assembleTree(page, entries);

  return page;
}

export function encodePage(page: PageConfig, codec: TextCodec, meta?: Metadata) {
  const seed = new Y.Doc();

  try {
    writePage(seed, page, codec);

    if (meta) {
      for (const [key, value] of Object.entries(packMetadata(meta))) {
        seed.getMap("__meta").set(key, value);
      }
    }

    return Y.encodeStateAsUpdate(seed);
  } finally {
    seed.destroy();
  }
}
