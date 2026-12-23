import { describe, expect, it } from "vitest";
import * as z from "zod/mini";

import { createEditorCore } from "../../core";

import type { QubixNode } from "../../validation";

const LEXKIT_HTML =
  "<p class='lexkit-paragraph'><span style='white-space: pre-wrap;'>Hello</span></p>";
const CANONICAL_HTML = "<p>Hello</p>";

type Rich = QubixNode<"richText", { content: string }>;

describe("headless richText writes", () => {
  it("sanitizes HTML on update, insert, and setConfig", () => {
    const editor = createEditorCore<Rich>({
      catalog: [
        {
          type: "richText",
          schema: z.object({ content: z.string() }),
          defaultProps: { content: "<p>Hi</p>" },
        },
      ],
      config: { blocks: [] },
    });

    const inserted = editor.insert("richText", { content: LEXKIT_HTML });

    if ("error" in inserted) throw Error(inserted.error.message);

    expect(inserted.props.content).toBe(CANONICAL_HTML);

    expect(editor.update(inserted.id, { content: LEXKIT_HTML })).toBe(true);
    expect(editor.getConfig().blocks[0]?.props.content).toBe(CANONICAL_HTML);

    expect(
      editor.setConfig({
        version: "1.0.0",
        blocks: [
          {
            id: "rt",
            type: "richText",
            props: { content: LEXKIT_HTML },
            layout: {},
          },
        ],
        modals: {},
      }),
    ).toBe(true);
    expect(editor.getConfig().blocks[0]?.props.content).toBe(CANONICAL_HTML);
  });
});
