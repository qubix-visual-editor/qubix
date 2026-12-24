import { describe, expect, it } from "vitest";

import { buildListEditableTextPath, parseEditableTextPath } from "./editableTextPath";

describe("editableTextPath", () => {
  it("builds and parses single-level list editable path", () => {
    const path = buildListEditableTextPath("options", "title", 2);

    expect(path).toBe("options.title.[idx-2]");
    expect(parseEditableTextPath(path)).toEqual({
      kind: "listField",
      listPath: ["options"],
      field: "title",
      indices: [2],
    });
  });

  it("builds and parses nested list editable path", () => {
    const path = buildListEditableTextPath(["columns", "links"], "label", [0, 1]);

    expect(path).toBe("columns.links.label.[idx-0].[idx-1]");
    expect(parseEditableTextPath(path)).toEqual({
      kind: "listField",
      listPath: ["columns", "links"],
      field: "label",
      indices: [0, 1],
    });
  });

  it("builds and parses pricing nested list editable path", () => {
    const path = buildListEditableTextPath(["plans", "features"], "text", [0, 1]);

    expect(path).toBe("plans.features.text.[idx-0].[idx-1]");
    expect(parseEditableTextPath(path)).toEqual({
      kind: "listField",
      listPath: ["plans", "features"],
      field: "text",
      indices: [0, 1],
    });
  });

  it("keeps plain property paths intact", () => {
    expect(parseEditableTextPath("text")).toEqual({ kind: "plain", prop: "text" });
  });

  it("keeps malformed list paths as plain", () => {
    expect(parseEditableTextPath("columns.links.label")).toEqual({
      kind: "plain",
      prop: "columns.links.label",
    });
    expect(parseEditableTextPath("columns.links.label.[idx-0]")).toEqual({
      kind: "plain",
      prop: "columns.links.label.[idx-0]",
    });
  });
});
