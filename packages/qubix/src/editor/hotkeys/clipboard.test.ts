import { describe, expect, it } from "vitest";

import { defineQubixNodes } from "../../runtime/blockCatalog";
import { createPageConfigValidatorFromCatalog } from "../../runtime/validatePageConfigFromCatalog";
import { field } from "../../schema/editorFields";

import { parseClipboardPayload } from "./clipboard";

import type { ReactNode } from "react";

const catalog = defineQubixNodes({
  text: {
    name: "Text",
    component: ((props: { text: string }) => props.text) as (
      props: Record<string, unknown>,
    ) => ReactNode,
    props: {
      text: field.text({ label: "Text", default: "Hello" }),
    },
  },
});

const validateConfig = createPageConfigValidatorFromCatalog({ catalog });

describe("clipboard payload", () => {
  it("accepts a catalog block and a page config", () => {
    const block = parseClipboardPayload(
      JSON.stringify({ id: "a", type: "text", props: { text: "Hi" }, layout: {} }),
      catalog,
      validateConfig,
    );

    expect(block).toMatchObject({ kind: "block", block: { id: "a", type: "text" } });

    const page = parseClipboardPayload(
      JSON.stringify({
        version: "1.0.0",
        blocks: [{ id: "a", type: "text", props: { text: "Hi" }, layout: {} }],
        modals: {},
      }),
      catalog,
      validateConfig,
    );

    expect(page?.kind).toBe("page");
  });

  it("rejects unknown JSON", () => {
    expect(parseClipboardPayload("{", catalog, validateConfig)).toBeNull();
    expect(
      parseClipboardPayload(
        JSON.stringify({ id: "a", type: "missing", props: {} }),
        catalog,
        validateConfig,
      ),
    ).toBeNull();
  });
});
