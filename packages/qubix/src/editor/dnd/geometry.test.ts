import { afterEach, describe, expect, it, vi } from "vitest";

import { hitTest, sideFor } from "./geometry";

import type { EmbeddedEnvironment } from "../provider/context";

describe("embedded drop zones", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });
  it("reserves the middle of a container for children", () => {
    expect([0.1, 0.25, 0.5, 0.75, 0.9].map((n) => sideFor(n, true))).toEqual([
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
      '<div data-qubix-node-id="parent" data-qubix-node-scope="mine"><div style="display:flex;flex-direction:row-reverse"><div><div data-qubix-node-id="child" data-qubix-node-scope="mine"></div></div></div></div>';
    const child = document.querySelector<HTMLElement>("[data-qubix-node-id=child]")!;
    child.style.visibility = "visible";
    vi.spyOn(document, "elementFromPoint").mockReturnValue(child);
    vi.spyOn(child, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 100));
    expect(hitTest(env, 10, 5)?.position).toMatchObject({ id: "child", side: "after" });
    expect(hitTest(env, 90, 95)?.position.side).toBe("before");
    expect(hitTest({ ...env, scope: "other" }, 10, 5)).toBeUndefined();
  });
});
