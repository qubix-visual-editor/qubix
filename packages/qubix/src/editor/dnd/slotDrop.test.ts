import { afterEach, expect, it, vi } from "vitest";

import { positionFor } from "../core/commands/drop";

import { createDropGap } from "./dropGap";
import { hitTest } from "./geometry";

import type { EmbeddedEnvironment } from "../provider/context";

const env = {
  scope: "mine",
  resolvedCatalog: [],
  pageConfig: { blocks: [{ id: "tabs", type: "tabs", children: [{ id: "a" }, { id: "b" }] }] },
} as unknown as EmbeddedEnvironment;

const child = (id: string) =>
  `<div data-qubix-drop-cell><div data-qubix-node-id="${id}" data-qubix-node-scope="mine"></div></div>`;

function mount(content: string) {
  document.body.innerHTML = `<div data-qubix-drop-root="mine" data-qubix-drop-parent data-qubix-layout="column"><div data-qubix-drop-cell>
<div data-qubix-node-id="tabs" data-qubix-node-scope="mine">${content}</div>
</div></div>`;

  for (const node of document.querySelectorAll<HTMLElement>("[data-qubix-node-id]")) {
    node.style.visibility = "visible";
    vi.spyOn(node, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 100));
  }

  vi.spyOn(document, "elementFromPoint");
}

function pointAt(selector: string) {
  vi.mocked(document.elementFromPoint).mockReturnValue(document.querySelector(selector));

  return hitTest(env, 20, 50)!;
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

it("keeps a nested child inside its own panel for both index and preview", () => {
  mount(`<div id="panel" data-qubix-drop-parent data-qubix-layout="column">${child("b")}</div>`);

  const hit = pointAt("[data-qubix-node-id=b]");

  expect(hit.position.visibleIds).toEqual(["b"]);
  createDropGap("Text").show(hit);
  expect(document.querySelector("#panel > [data-drop-gap]")).toBeTruthy();
});

it("ignores a mounted hidden panel when dropping on the tabs header", () => {
  mount(`<button>Tabs</button><div hidden data-qubix-drop-parent data-qubix-layout="column">${child(
    "a",
  )}</div>
<div id="active" data-qubix-drop-parent data-qubix-layout="column">${child("b")}</div>`);

  const hit = pointAt("button");

  expect(hit.position.visibleIds).toEqual(["b"]);
  expect(
    positionFor(env.pageConfig, { type: "component", componentType: "text" }, hit.position),
  ).toEqual({ parentBlockId: "tabs", childIndex: 2 });
  createDropGap("Text").show(hit);
  expect(document.querySelector("#active > [data-drop-gap]")).toBeTruthy();
});

it("moves the same gap between empty panels under the pointer", () => {
  mount(
    '<div id="one" data-qubix-drop-parent data-qubix-layout="column"></div><div id="two" data-qubix-drop-parent data-qubix-layout="column"></div>',
  );

  const gap = createDropGap("Text");

  gap.show(pointAt("#one"));
  gap.show(pointAt("#two"));
  expect(document.querySelector("#two > [data-drop-gap]")).toBeTruthy();
});

it("targets the child when the pointer hits unused grid cell space", () => {
  mount(
    `<div data-qubix-drop-parent data-qubix-layout="grid" style="grid-template-columns:100px 100px">${child(
      "a",
    )}</div>`,
  );
  expect(pointAt('[data-qubix-layout="grid"] > [data-qubix-drop-cell]').position).toMatchObject({
    id: "a",
    side: "before",
  });
});

it("leaves a header inert when its panels own independent drop zones", () => {
  const warning = vi.spyOn(console, "warn").mockImplementation(() => {});

  mount(`<button>Tabs</button><section><div data-qubix-node-id="a" data-qubix-node-scope="mine">
    <div data-qubix-drop-parent data-qubix-layout="column"></div>
  </div></section>`);
  expect(pointAt("button")).toBeUndefined();
  expect(warning).not.toHaveBeenCalled();
});

it("rejects class-only layouts and warns once per missing contract", () => {
  const warning = vi.spyOn(console, "warn").mockImplementation(() => {});

  mount(
    '<div class="qubix-layout-container" style="display:flex"><div class="qubix-slot-empty"></div></div>',
  );
  expect(pointAt(".qubix-slot-empty")).toBeUndefined();
  expect(pointAt(".qubix-layout-container")).toBeUndefined();
  expect(warning).toHaveBeenCalledOnce();
  expect(warning).toHaveBeenCalledWith(expect.stringMatching(/tabs.*getQubixDropParentProps/));
});

it("does not borrow an ancestor cell when a slot is missing its own cell", () => {
  mount(
    '<div data-qubix-drop-parent data-qubix-layout="column"><div data-qubix-node-id="b" data-qubix-node-scope="mine"></div></div>',
  );
  expect(pointAt("[data-qubix-node-id=b]")).toBeUndefined();
  expect(pointAt("[data-qubix-node-id=tabs] > [data-qubix-drop-parent]")).toBeUndefined();
});

it.each([
  [false, "after"],
  [true, "before"],
])("combines RTL with reverse=%s", (reverse, side) => {
  mount(
    `<div class="arbitrary" data-qubix-drop-parent data-qubix-layout="row" style="direction:rtl" ${
      reverse ? "data-qubix-reverse" : ""
    }>${child("a")}</div>`,
  );
  expect(pointAt("[data-qubix-node-id=a]").position.side).toBe(side);
});

it("uses the empty modal root, not the page, and rejects another scope", () => {
  document.body.innerHTML =
    '<div data-qubix-drop-root="mine" data-qubix-drop-modal="promo" data-qubix-drop-parent data-qubix-layout="column"></div>';
  vi.spyOn(document, "elementFromPoint").mockReturnValue(document.body.firstElementChild);

  const modalEnv = {
    ...env,
    pageConfig: { ...env.pageConfig, modals: { promo: { title: "Promo", blocks: [] } } },
  };
  const hit = hitTest(modalEnv, 0, 0)!;

  expect(hit.position).toMatchObject({ side: "inside", modalId: "promo", visibleIds: [] });
  expect(hitTest({ ...modalEnv, scope: "other" }, 0, 0)).toBeUndefined();
  createDropGap("Text").show(hit);
  expect(document.querySelector("[data-qubix-drop-modal] > [data-drop-gap]")).toBeTruthy();
});

it("accepts an empty page root and rejects a root owned by another instance", () => {
  document.body.innerHTML =
    '<main class="unrelated" data-qubix-drop-parent data-qubix-layout="column" data-qubix-drop-root="mine"></main>';
  vi.spyOn(document, "elementFromPoint").mockReturnValue(document.body.firstElementChild);

  const hit = hitTest(env, 0, 0)!;

  expect(hit.position).toMatchObject({ side: "inside", visibleIds: [] });
  expect(hitTest({ ...env, scope: "other" }, 0, 0)).toBeUndefined();
  expect(hit.destination?.parent).toBe(document.body.firstElementChild);
});
