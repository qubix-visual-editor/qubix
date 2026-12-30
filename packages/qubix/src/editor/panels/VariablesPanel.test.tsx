import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";

import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { field } from "../../schema/editorFields";
import { createEditorFromCatalog } from "../createEditorFromCatalog";
import { useVariableHighlights } from "../inline-editing/useVariableHighlights";

const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    component: (props) => <p data-editable-text="title">{props.title}</p>,
    props: { title: field.text({ label: "Title", default: "Hello" }) },
  }),
]);
const editor = createEditorFromCatalog({ catalog });
const hero = {
  id: "hero",
  type: "hero" as const,
  layout: {},
  props: { title: "Hello {{company}} {{city}}" },
};

function Harness() {
  const validated = editor.validateConfig({
    vars: { company: "Qubix" },
    blocks: [hero],
    modals: { promo: { blocks: [{ ...hero, id: "other" }] } },
  });

  if (!validated.success) throw validated.error;

  const [page, setPage] = useState(validated.data);

  return (
    <editor.Provider config={page} onChange={setPage}>
      <editor.Controls defaultActive defaultTab="variables" />
      <output data-testid="page">{JSON.stringify(page)}</output>
    </editor.Provider>
  );
}

it("creates missing variables, renames across modals with one undo, and deletes", async () => {
  render(<Harness />);
  fireEvent.click(await screen.findByText("Uses: 2"));
  fireEvent.change(screen.getByLabelText("Value"), { target: { value: "Riga" } });
  fireEvent.click(screen.getByText("Apply"));
  expect(screen.getByText("Hello Qubix Riga")).toBeTruthy();
  fireEvent.click(screen.getByText("company"));
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "brand" } });
  fireEvent.change(screen.getByLabelText("Value"), { target: { value: "Updated" } });
  fireEvent.click(screen.getByText("Apply"));
  expect(screen.getByText("Hello Updated Riga")).toBeTruthy();

  const page = () => screen.getByTestId("page").textContent;

  expect(page()?.match(/\{\{brand\}\}/g)).toHaveLength(2);
  fireEvent.click(screen.getByTitle(/Undo/));
  expect(page()?.match(/\{\{company\}\}/g)).toHaveLength(2);
  expect(screen.getByText("Hello Qubix Riga")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Delete city"));
  expect(screen.getByText("Hello Qubix {{city}}")).toBeTruthy();
  expect(screen.getByText("Uses: 2")).toBeTruthy();
});

it("shows missing keys in layers and inspector and edits the original template", async () => {
  render(<Harness />);
  await screen.findByText("Uses: 2");
  fireEvent.click(screen.getByLabelText("Layers"));
  expect(
    await screen.findByTitle("Undefined variables: city", undefined, { timeout: 4000 }),
  ).toBeTruthy();
  fireEvent.doubleClick(screen.getByText("Hello Qubix {{city}}"));

  const input = await waitFor(
    () => {
      const node = document.querySelector<HTMLElement>("[data-inline-input]");

      expect(node).toBeTruthy();

      return node!;
    },
    { timeout: 4000 },
  );

  expect(input.textContent).toBe(hero.props.title);
  expect(
    await screen.findByText("Undefined variables: city", undefined, { timeout: 4000 }),
  ).toBeTruthy();
  input.innerText = "Hi {{company}} {{city}}";
  fireEvent.input(input);
  fireEvent.blur(input);
  await waitFor(() => expect(screen.getByText("Hi Qubix {{city}}")).toBeTruthy());
  expect(screen.getByTestId("page").textContent).toContain("Hi {{company}}");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function mockHighlights() {
  const highlights = new Map<string, Set<Range>>();

  vi.stubGlobal("Highlight", Set);
  vi.stubGlobal("CSS", Object.assign(Object.create(CSS), { highlights }));

  return () =>
    [...highlights.values()].flatMap((ranges) => [...ranges].map((range) => range.toString()));
}

it("highlights only the missing token on the canvas and clears it after creation", async () => {
  const highlighted = mockHighlights();

  render(<Harness />);

  const action = await screen.findByText("Uses: 2");

  await waitFor(() => expect(highlighted()).toEqual(["{{city}}"]));
  fireEvent.click(action);
  fireEvent.change(screen.getByLabelText("Value"), { target: { value: "Oslo" } });
  fireEvent.click(screen.getByText("Apply"));
  expect(highlighted()).toEqual([]);
});

function Canvas({ scope }: { scope: string }) {
  useVariableHighlights(
    { version: "1", blocks: [hero], modals: { promo: { blocks: [hero] } } },
    scope,
  );

  return <div data-qubix-node-scope={scope}>{"{{city}}"}</div>;
}

it("tracks late modal content and removes only the closing editor's ranges", async () => {
  const highlighted = mockHighlights();
  const first = render(<Canvas scope="first" />);
  const second = render(<Canvas scope="second" />);

  expect(highlighted()).toEqual(["{{city}}", "{{city}}"]);

  const modal = render(<aside data-qubix-node-scope="second">{"{{company}}"}</aside>);

  await waitFor(() =>
    expect(highlighted().sort()).toEqual(["{{city}}", "{{city}}", "{{company}}"]),
  );
  first.unmount();
  expect(highlighted()).toEqual(["{{city}}", "{{company}}"]);
  modal.unmount();
  await waitFor(() => expect(highlighted()).toEqual(["{{city}}"]));
  second.unmount();
  expect(highlighted()).toEqual([]);
});
