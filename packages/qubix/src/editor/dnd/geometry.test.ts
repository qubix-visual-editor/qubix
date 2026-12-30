import { afterEach, describe, expect, it, vi } from "vitest";

import { hitTest, sideFor } from "./geometry";

import type { EmbeddedEnvironment } from "../provider/context";

describe("embedded drop zones", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it("reserves the middle of a container for children", () => {
    expect([0.1, 0.25, 0.5, 0.75, 0.9].map((ratio) => sideFor(ratio, true))).toEqual([
      "before",
      "inside",
      "inside",
      "inside",
      "after",
    ]);
    expect(sideFor(0.5, false)).toBe("after");
  });

  it("resolves nested row children and ignores unrelated editors", () => {
    const env = {
      scope: "mine",
      resolvedCatalog: [],
      pageConfig: { blocks: [{ id: "parent", children: [{ id: "child" }] }] },
    } as unknown as EmbeddedEnvironment;

    document.body.innerHTML =
      '<div data-qubix-node-id="parent" data-qubix-node-scope="mine"><div class="anything" data-qubix-drop-parent data-qubix-layout="row" data-qubix-reverse><div data-qubix-drop-cell><div data-qubix-node-id="child" data-qubix-node-scope="mine"></div></div></div></div>';

    const child = document.querySelector<HTMLElement>("[data-qubix-node-id=child]")!;

    child.style.visibility = "visible";
    vi.spyOn(document, "elementFromPoint").mockReturnValue(child);
    vi.spyOn(child, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 100));
    expect(hitTest(env, 10, 5)?.position).toMatchObject({ id: "child", side: "after" });
    expect(hitTest(env, 90, 95)?.position.side).toBe("before");
    expect(hitTest({ ...env, scope: "other" }, 10, 5)).toBeUndefined();
  });

  it("reads row axis from the drop-parent contract", () => {
    const env = {
      scope: "mine",
      resolvedCatalog: [],
      pageConfig: { blocks: [{ id: "parent", children: [{ id: "child" }] }] },
    } as unknown as EmbeddedEnvironment;

    document.body.innerHTML =
      '<div data-qubix-node-id="parent" data-qubix-node-scope="mine"><div data-qubix-drop-parent data-qubix-layout="row"><div data-qubix-drop-cell><div data-qubix-node-id="child" data-qubix-node-scope="mine"></div></div></div></div>';

    const child = document.querySelector<HTMLElement>("[data-qubix-node-id=child]")!;

    child.style.visibility = "visible";
    vi.spyOn(document, "elementFromPoint").mockReturnValue(child);
    vi.spyOn(child, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 100));
    expect(hitTest(env, 10, 50)?.position).toMatchObject({
      id: "child",
      side: "before",
      visibleIds: ["child"],
    });
    expect(hitTest(env, 90, 50)?.position.side).toBe("after");
  });
});
