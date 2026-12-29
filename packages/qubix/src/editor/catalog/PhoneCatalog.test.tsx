import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { EditorSessionContext } from "../provider/editorSession";

import PhoneCatalog from "./PhoneCatalog";

import type { Session } from "../api/useSession";

function setup() {
  const drop = vi.fn(() => "new");
  const collapse = vi.fn();
  const selectBlock = vi.fn();
  const template = { id: "intro", title: "Intro", blocks: [] };
  const onTemplate = vi.fn();
  const session = {
    phone: true,
    selected: "parent",
    api: { core: { drop } },
    collapse,
    selectBlock,
    environment: {
      openedModalId: null,
      pageConfig: { blocks: [{ id: "parent", type: "box", children: [] }] },
      resolvedCatalog: [
        { type: "box", editor: { name: "Box" } },
        { type: "text", editor: { name: "Text" } },
      ],
      templates: [template],
    },
  } as unknown as Session;
  render(
    <EditorSessionContext.Provider value={session}>
      <PhoneCatalog onTemplate={onTemplate} />
    </EditorSessionContext.Provider>,
  );
  return { drop, collapse, selectBlock, onTemplate, template };
}

it("adds inside the selected container only when tapped", () => {
  const { drop, collapse, selectBlock } = setup();
  const button = screen.getByRole("button", { name: "Text" });
  fireEvent.pointerDown(button);
  fireEvent.pointerMove(button, { clientY: 100 });
  expect(drop).not.toHaveBeenCalled();
  fireEvent.click(button);
  expect(drop).toHaveBeenCalledWith(
    { type: "component", componentType: "text" },
    expect.objectContaining({ side: "inside", id: "parent" }),
  );
  expect(selectBlock).toHaveBeenCalledWith("new");
  expect(collapse).toHaveBeenCalledWith(true);
});

it("retains the chosen destination across template browsing and search", () => {
  const { onTemplate, template } = setup();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "1" } });
  fireEvent.click(screen.getByRole("button", { name: "Templates" }));
  expect(screen.queryByRole("button", { name: "Text" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Search components" }));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "INTRO" } });
  fireEvent.click(screen.getByText("Intro"));
  expect(onTemplate).toHaveBeenCalledWith(
    template,
    expect.objectContaining({ side: "before", id: "parent" }),
  );
});
