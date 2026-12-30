import { describe, expect, it } from "vitest";

import { isRichTextChromeTarget } from "./richTextChrome";

describe("richTextChrome selectors", () => {
  it("treats listbox overlays as rich text chrome targets", () => {
    const host = document.createElement("div");

    host.innerHTML = '<div role="listbox"><div role="option">Add to cart</div></div>';

    const option = host.querySelector("[role='option']");
    const listbox = host.querySelector("[role='listbox']");

    expect(isRichTextChromeTarget(option)).toBe(true);
    expect(isRichTextChromeTarget(listbox)).toBe(true);
  });
});
