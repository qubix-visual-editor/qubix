import { render, screen } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { useLabeledSlotItems } from "../integration/useLabeledSlotItems";
import { createQubixNodeFactory, defineQubixNodes } from "../runtime/blockCatalog";
import { field } from "../schema/editorFields";
import { getListSearchAdapter } from "../shared/searchAdapters";

import { createEditorFromCatalog } from "./createEditorFromCatalog";

const catalog = defineQubixNodes({
  hero: {
    name: "Hero",
    description: "Hero section",
    component: ((props: { title: string }) => <div>{props.title}</div>) as (
      props: Record<string, unknown>,
    ) => ReactNode,
    props: {
      title: field.text({ label: "Title", default: "Default title" }),
    },
  },
});

describe("createEditorFromCatalog", () => {
  it("renders the page through Provider and exposes Controls", () => {
    const editor = createEditorFromCatalog({ catalog });
    const config = editor.validateConfig({
      version: "1.0.0",
      blocks: [{ id: "hero-1", type: "hero", props: { title: "Hello" }, layout: {} }],
      modals: {},
    });

    expect(config.success).toBe(true);
    if (!config.success) {
      return;
    }

    const initial = config.data;

    function Harness() {
      const [page, setPage] = useState(initial);
      return (
        <editor.Provider config={page} onChange={setPage}>
          <editor.Controls />
        </editor.Provider>
      );
    }

    render(<Harness />);
    expect(screen.getByText("Hello")).toBeTruthy();
    expect(screen.getByRole("button", { name: /edit page/i })).toBeTruthy();
  });
});

it("keeps slot names and private adapters local to each editor", () => {
  function Tabs() {
    const items = useLabeledSlotItems({ parentBlockType: "tabs", children: [<span key="a" />] });
    return <div>{items[0]?.title}</div>;
  }
  function instance(titlePrefix: string) {
    const entries = defineQubixNodes({
      box: { name: "Box", component: () => null, props: {} },
      tabs: { name: "Tabs", component: Tabs, props: {}, slot: { titlePrefix } },
    });
    const create = createQubixNodeFactory(entries);
    const editor = createEditorFromCatalog({
      catalog: entries,
      listSearchAdapters: [
        {
          key: "private-demo",
          search: async () => [],
          mapResultToListItem: (item) => item,
          getResultTitle: () => titlePrefix,
          getListItemId: () => undefined,
        },
      ],
    });
    return { create, editor };
  }
  const first = instance("Slide");
  const second = instance("Panel");
  const a = first.create("tabs");
  const b = second.create("tabs");
  expect(a.children?.[0]?.layerTitle).toBe("Slide 1");
  expect(b.children?.[0]?.layerTitle).toBe("Panel 1");
  expect(getListSearchAdapter("private-demo")).toBeUndefined();
  render(
    <>
      <first.editor.Provider
        config={{ blocks: [a], version: "1", modals: {} }}
        onChange={() => {}}
      />
      <second.editor.Provider
        config={{ blocks: [b], version: "1", modals: {} }}
        onChange={() => {}}
      />
    </>,
  );
  expect(screen.getByText("Slide 1")).toBeTruthy();
  expect(screen.getByText("Panel 1")).toBeTruthy();
});
