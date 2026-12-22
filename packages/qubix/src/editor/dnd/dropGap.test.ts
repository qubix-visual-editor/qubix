import { afterEach, describe, expect, it } from "vitest";

import { createDropGap } from "./dropGap";

import type { DropHit } from "./geometry";

function hit(anchor: HTMLElement, side: DropHit["position"]["side"], tree = false): DropHit {
  return {
    anchor,
    position: { id: "target", side },
    tree,
    hint: "",
    marker: { left: 0, top: 0, width: 20, height: 30, background: "", outline: "" },
  };
}
describe("insertion preview", () => {
  afterEach(() => document.body.replaceChildren());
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
    gap.show(hit(anchor, "after", true));
    expect(branch.nextElementSibling).toHaveAttribute("data-drop-gap", "after");
    gap.show(hit(anchor, "inside", true));
    expect(branch.lastElementChild).toHaveAttribute("data-drop-gap", "inside");
    gap.show(undefined);
    expect(document.querySelector("[data-drop-gap]")).toBeNull();
  });
  it("reserves a horizontal flex item next to the sizing wrapper", () => {
    document.body.innerHTML =
      '<div class="qubix-layout-container" style="display:flex;flex-direction:row"><div><div data-qubix-node-scope="local"></div></div></div>';
    const anchor = document.querySelector<HTMLElement>("[data-qubix-node-scope]")!;
    const gap = createDropGap("Text");
    gap.show(hit(anchor, "before"));
    expect(anchor.parentElement?.previousElementSibling).toHaveAttribute("data-direction", "row");
  });
});
