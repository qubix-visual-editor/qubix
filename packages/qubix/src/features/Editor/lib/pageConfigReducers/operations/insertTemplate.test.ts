import { describe, expect, it } from "vitest";

import { insertTemplate } from "./insertTemplate";

describe("insertTemplate", () => {
  it("replaces root blocks for page templates", () => {
    const config = {
      version: "1.0.0",
      blocks: [{ id: "root-1", type: "text", props: { text: "Old" }, layout: {} }],
      modals: {},
    };

    const next = insertTemplate(config, {
      kind: "page",
      blocks: [{ id: "tpl-1", type: "text", props: { text: "New page" }, layout: {} }],
    });

    expect(next.blocks).toHaveLength(1);
    expect((next.blocks[0]?.props as { text: string }).text).toBe("New page");
    expect(next.blocks[0]?.id).not.toBe("tpl-1");
  });

  it("inserts section template after selected root block", () => {
    const config = {
      version: "1.0.0",
      blocks: [
        { id: "root-1", type: "text", props: { text: "First" }, layout: {} },
        { id: "root-2", type: "text", props: { text: "Last" }, layout: {} },
      ],
      modals: {},
    };

    const next = insertTemplate(config, {
      kind: "section",
      selectedBlockId: "root-1",
      blocks: [{ id: "tpl-1", type: "text", props: { text: "Inserted" }, layout: {} }],
    });

    expect((next.blocks[1]?.props as { text: string }).text).toBe("Inserted");
    expect((next.blocks[2]?.props as { text: string }).text).toBe("Last");
  });
});
