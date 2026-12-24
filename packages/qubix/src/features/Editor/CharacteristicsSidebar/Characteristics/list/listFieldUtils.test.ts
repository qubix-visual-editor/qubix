import { describe, expect, it } from "vitest";

import { type ListItemCharacteristicsFieldConfig, type ListItemFieldConfig } from "../types";

import {
  cloneEditorValue,
  createDefaultListItem,
  getListItemIndexFromKey,
  getListItemKey,
  patchListItemAtIndex,
  reorderListItems,
  updateNestedListField,
} from "./listFieldUtils";

describe("listFieldUtils", () => {
  it("reorders list items by source and target index", () => {
    expect(reorderListItems(["A", "B", "C"], 0, 2)).toEqual(["B", "C", "A"]);
    expect(reorderListItems(["A", "B", "C"], 2, 0)).toEqual(["C", "A", "B"]);
  });

  it("returns original list when reorder indices are invalid", () => {
    const source = ["A", "B", "C"];

    expect(reorderListItems(source, 1, 1)).toBe(source);
    expect(reorderListItems(source, -1, 1)).toBe(source);
    expect(reorderListItems(source, 1, 10)).toBe(source);
  });

  it("creates and parses list item key", () => {
    const key = getListItemKey("options", 3);
    expect(key).toBe("options::3");
    expect(getListItemIndexFromKey(key)).toBe(3);
    expect(getListItemIndexFromKey("options::x")).toBeNull();
  });

  it("creates default list item with cloned defaults", () => {
    const defaultValue = { href: "/start", attrs: ["a"] };
    const itemFields: ListItemFieldConfig[] = [
      { type: "input", key: "title", label: "Title", defaultValue: "Hello" },
      {
        type: "link",
        key: "link",
        label: "Link",
        defaultValue,
      },
    ];
    const item = createDefaultListItem(itemFields);

    expect(item).toEqual({
      title: "Hello",
      link: { href: "/start", attrs: ["a"] },
    });
    expect(item.link).not.toBe(defaultValue);
  });

  it("creates default list item from template and keeps non-metadata fields", () => {
    const template = {
      id: 10,
      hidden: "server-only",
      title: "Template title",
      nested: { enabled: true },
    };
    const itemFields: ListItemFieldConfig[] = [
      { type: "input", key: "title", label: "Title", defaultValue: "Field title" },
      { type: "input", key: "subtitle", label: "Subtitle", defaultValue: "Field subtitle" },
    ];

    const item = createDefaultListItem(itemFields, template);

    expect(item).toEqual({
      id: 10,
      hidden: "server-only",
      title: "Template title",
      nested: { enabled: true },
      subtitle: "Field subtitle",
    });
    expect(item.nested).not.toBe(template.nested);
  });

  it("merges createDefaultItem result as template with field defaults", () => {
    const itemFields: ListItemFieldConfig[] = [
      { type: "input", key: "title", label: "Title", defaultValue: "Fallback title" },
      { type: "input", key: "slug", label: "Slug", defaultValue: "" },
    ];
    const createDefaultItem = () => ({ slug: "product-1" });

    expect(
      createDefaultListItem(itemFields, createDefaultItem() as Record<string, unknown>),
    ).toEqual({
      title: "Fallback title",
      slug: "product-1",
    });
  });

  it("falls back to metadata default when template value is missing", () => {
    const itemFields: ListItemFieldConfig[] = [
      { type: "input", key: "title", label: "Title", defaultValue: "Field title" },
    ];

    expect(createDefaultListItem(itemFields, {})).toEqual({ title: "Field title" });
  });

  it("creates default list item with nested list field", () => {
    const itemFields: ListItemCharacteristicsFieldConfig[] = [
      { type: "input", key: "title", label: "Title", defaultValue: "Column" },
      {
        type: "list",
        key: "links",
        label: "Links",
        defaultValue: [{ label: "Home", href: "#" }],
        itemFields: [
          { type: "input", key: "label", label: "Label", defaultValue: "Link" },
          { type: "input", key: "href", label: "URL", defaultValue: "#" },
        ],
      },
    ];

    expect(createDefaultListItem(itemFields)).toEqual({
      title: "Column",
      links: [{ label: "Home", href: "#" }],
    });
  });

  it("updates nested list field by path", () => {
    const blockProps = {
      columns: [
        {
          title: "Product",
          links: [
            { label: "Features", href: "#" },
            { label: "Pricing", href: "#" },
          ],
        },
      ],
    };

    const nextProps = updateNestedListField(
      blockProps,
      ["columns", "links"],
      "label",
      [0, 1],
      "Plans",
    );

    expect(nextProps).toEqual({
      columns: [
        {
          title: "Product",
          links: [
            { label: "Features", href: "#" },
            { label: "Plans", href: "#" },
          ],
        },
      ],
    });
    expect(nextProps?.columns).not.toBe(blockProps.columns);
  });

  it("patches list item at index", () => {
    const source = [{ title: "A", subtitle: "B" }, { title: "C" }];
    const next = patchListItemAtIndex(source, 0, { title: "N" });

    expect(next).toEqual([{ title: "N", subtitle: "B" }, { title: "C" }]);
    expect(next).not.toBe(source);
    expect(source[0]).toEqual({ title: "A", subtitle: "B" });
  });

  it("returns null when patch index is invalid", () => {
    const source = [{ title: "A" }];
    expect(patchListItemAtIndex(source, -1, { title: "N" })).toBeNull();
    expect(patchListItemAtIndex(source, 5, { title: "N" })).toBeNull();
  });

  it("deep clones plain values", () => {
    const source = { nested: { text: "A" }, items: ["x", "y"] };
    const next = cloneEditorValue(source);

    expect(next).toEqual(source);
    expect(next).not.toBe(source);
    expect(next.nested).not.toBe(source.nested);
    expect(next.items).not.toBe(source.items);
  });
});
