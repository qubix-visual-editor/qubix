import { afterEach, describe, expect, it } from "vitest";

import { createDropGap } from "./dropGap";

import type { DropHit } from "./geometry";

function hit(anchor: HTMLElement, side: DropHit["position"]["side"]) {
  return {
    anchor,
    destination: { parent: anchor.parentElement!, cell: anchor },
    position: { id: "target", side },
    tree: false as const,
    hint: "",
    marker: { left: 0, top: 0, width: 20, height: 30, background: "", outline: "" },
  };
}

function treeHit(anchor: HTMLElement, side: DropHit["position"]["side"]): DropHit {
  return { ...hit(anchor, side), tree: true, destination: undefined };
}

describe("insertion preview", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it("opens one gap, keeps its destination under the pointer and clears it on cancellation", () => {
    const anchor = document.createElement("div");

    document.body.append(anchor);

    const gap = createDropGap("Text");
    const target = hit(anchor, "before");

    gap.show(target);

    const slot = anchor.previousElementSibling!;

    expect(slot.textContent).toBe("Text");
    expect(gap.underPointer(slot.firstElementChild)).toBe(target);
    gap.show(hit(anchor, "after"));
    expect(anchor.nextElementSibling).toBe(slot);
    gap.clear();
    expect(document.body.children).toHaveLength(1);
  });

  it("places a sibling after the whole expanded layer and a child in its branch", () => {
    document.body.innerHTML = "<div data-layer-row></div><div data-layer-branch><div></div></div>";

    const anchor = document.body.firstElementChild as HTMLElement;
    const branch = anchor.nextElementSibling!;
    const gap = createDropGap("Box");

    gap.show(treeHit(anchor, "after"));
    expect(branch.nextElementSibling).toHaveAttribute("data-drop-gap", "after");
    gap.show(treeHit(anchor, "inside"));
    expect(branch.lastElementChild).toHaveAttribute("data-drop-gap", "inside");
    gap.show(undefined);
    expect(document.querySelector("[data-drop-gap]")).toBeNull();
  });

  it("reserves a horizontal flex item next to the drop cell", () => {
    document.body.innerHTML =
      '<div data-qubix-drop-parent data-qubix-layout="row" class="qubix-layout-container" style="display:flex;flex-direction:row"><div data-qubix-drop-cell><div data-qubix-node-scope="local"></div></div></div>';

    const anchor = document.querySelector<HTMLElement>("[data-qubix-node-scope]")!;
    const gap = createDropGap("Text");
    const cell = anchor.closest<HTMLElement>("[data-qubix-drop-cell]")!;

    gap.show({ ...hit(anchor, "before"), destination: { parent: cell.parentElement!, cell } });
    expect(anchor.closest("[data-qubix-drop-cell]")?.previousElementSibling).toHaveAttribute(
      "data-direction",
      "row",
    );
  });

  it("inserts an inside gap into the marked drop parent, including an empty slot", () => {
    document.body.innerHTML =
      '<div data-qubix-node-id="box" data-qubix-node-scope="local"><div data-qubix-drop-parent data-qubix-layout="column"></div></div>';

    const anchor = document.body.firstElementChild as HTMLElement;
    const parent = anchor.firstElementChild as HTMLElement;
    const gap = createDropGap("Text");

    gap.show({
      ...hit(anchor, "inside"),
      destination: { parent, cell: null },
      position: { id: "box", side: "inside" },
    });
    expect(parent.lastElementChild).toHaveAttribute("data-drop-gap", "inside");
  });
});
