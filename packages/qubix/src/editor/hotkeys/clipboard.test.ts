import { describe, expect, it } from "vitest";

import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { createPageConfigValidatorFromCatalog } from "../../runtime/validatePageConfigFromCatalog";
import { field } from "../../schema/editorFields";

import { parseClipboardPayload } from "./clipboard";

const catalog = defineCatalog([
  defineBlock({
    type: "text",
    name: "Text",
    component: (props) => props.text,
    props: {
      text: field.text({ label: "Text", default: "Hello" }),
    },
  }),
]);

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
