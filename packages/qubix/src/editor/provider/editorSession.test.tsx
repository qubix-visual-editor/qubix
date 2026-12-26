import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, it, vi } from "vitest";

import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { createEditorFromCatalog } from "../createEditorFromCatalog";
import { useEditor } from "../useEditor";

import { useEditorSession } from "./editorSession";

vi.mock("../panels/Panel", () => ({
  Panel() {
    const {
      api: { core },
      environment,
    } = useEditorSession();

    return (
      <button onClick={() => core.saveVariable({ name: "city", value: "Oslo" })}>
        Edit {environment.pageConfig.version}
      </button>
    );
  },
}));

const { Provider, validateConfig } = createEditorFromCatalog({
  catalog: defineCatalog([
    defineBlock({ type: "box", name: "Box", component: () => null, props: {} }),
  ]),
});

function Controls({ name }: { name: string }) {
  const { editor, toggle, undo, canUndo } = useEditor({ defaultActive: true });

  return (
    <>
      {editor}
      <button onClick={toggle}>Toggle {name}</button>
      <button disabled={!canUndo} onClick={undo}>
        Undo {name}
      </button>
    </>
  );
}

function Editor({ name }: { name: string }) {
  const [page, setPage] = useState(() => {
    const initial = validateConfig({ version: name, blocks: [] });

    if (!initial.success) {
      throw initial.error;
    }

    return initial.data;
  });

  return (
    <Provider config={page} onChange={setPage}>
      <Controls name={name} />
      <output data-testid={name}>{page.vars?.city}</output>
    </Provider>
  );
}

it("shares the session through the portal and keeps editor histories separate", async () => {
  render(
    <>
      <Editor name="first" />
      <Editor name="second" />
    </>,
  );

  await screen.findByText("Edit second");
  fireEvent.click(await screen.findByText("Edit first"));
  expect(screen.getByTestId("first").textContent).toBe("Oslo");
  expect(screen.getByTestId("second").textContent).toBe("");
  expect(screen.getByText("Undo second").hasAttribute("disabled")).toBe(true);

  fireEvent.click(screen.getByText("Toggle first"));
  expect(screen.queryByText("Edit first")).toBeNull();
  fireEvent.click(screen.getByText("Toggle first"));
  await screen.findByText("Edit first");
  fireEvent.click(screen.getByText("Undo first"));
  expect(screen.getByTestId("first").textContent).toBe("");
});

it("requires a local editor session", () => {
  expect(() => renderHook(useEditorSession)).toThrow(
    "useEditorSession requires an EditorSessionContext provider",
  );
});
