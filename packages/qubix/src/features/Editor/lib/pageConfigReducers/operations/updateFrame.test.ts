import { describe, expect, it } from "vitest";

import { type QubixNode, type PageConfig } from "@/validation";

import { updateFrame } from "./updateFrame";

function createConfig(block: QubixNode): PageConfig {
  return {
    version: "test",
    pageSettings: {},
    blocks: [block],
  } as PageConfig;
}

describe("updateFrame layout merge", () => {
  it("removes layout key when patch value is undefined", () => {
    const block = {
      id: "block-1",
      type: "text",
      layout: {
        paddingTop: ["16"],
        paddingBottom: ["24"],
      },
    } as QubixNode;
    const config = createConfig(block);

    const result = updateFrame(config, {
      id: block.id,
      type: block.type,
      layout: { paddingTop: undefined },
    });

    expect(result.blocks[0].layout?.paddingTop).toBeUndefined();
    expect(result.blocks[0].layout?.paddingBottom).toEqual(["24"]);
  });

  it("keeps empty layout object when last layout fields are cleared", () => {
    const block = {
      id: "block-1",
      type: "text",
      layout: {
        paddingTop: ["16"],
        paddingBottom: ["24"],
        paddingLeft: ["8"],
        paddingRight: ["8"],
      },
    } as QubixNode;
    const config = createConfig(block);

    const result = updateFrame(config, {
      id: block.id,
      type: block.type,
      layout: {
        paddingTop: undefined,
        paddingBottom: undefined,
        paddingLeft: undefined,
        paddingRight: undefined,
      },
    });

    expect(result.blocks[0].layout).toEqual({});
  });
});

describe("updateFrame props merge", () => {
  it("removes prop key when patch value is undefined", () => {
    const block = {
      id: "block-1",
      type: "text",
      layout: {},
      props: {
        color: ["#000000"],
        content: ["Hello"],
      },
    } as QubixNode;
    const config = createConfig(block);

    const result = updateFrame(config, {
      id: block.id,
      type: block.type,
      props: { color: undefined },
    });

    expect(result.blocks[0].props).toEqual({ content: ["Hello"] });
  });

  it("keeps nullable per-device layout tuples", () => {
    const block = {
      id: "block-1",
      type: "text",
      layout: {
        maxWidth: [320, 200],
      },
    } as QubixNode;
    const config = createConfig(block);

    const result = updateFrame(config, {
      id: block.id,
      type: block.type,
      layout: { maxWidth: [null, 200] },
    });

    expect(result.blocks[0].layout?.maxWidth).toEqual([null, 200]);
  });
});

describe("updateFrame attrs replacement", () => {
  it("replaces attrs with the provided list", () => {
    const block = {
      id: "block-1",
      type: "text",
      layout: {},
      attrs: [{ key: "old-key", value: "old-value" }],
    } as QubixNode;
    const config = createConfig(block);

    const result = updateFrame(config, {
      id: block.id,
      type: block.type,
      attrs: [{ key: "new-key", value: "new-value" }],
    });

    expect(result.blocks[0].attrs).toEqual([{ key: "new-key", value: "new-value" }]);
  });

  it("clears attrs when empty list is provided", () => {
    const block = {
      id: "block-1",
      type: "text",
      layout: {},
      attrs: [{ key: "data-id", value: "hero" }],
    } as QubixNode;
    const config = createConfig(block);

    const result = updateFrame(config, {
      id: block.id,
      type: block.type,
      attrs: [],
    });

    expect(result.blocks[0].attrs).toBeUndefined();
  });
});
