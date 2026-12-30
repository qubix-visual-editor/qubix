import { afterEach, describe, expect, it } from "vitest";

import { liveEditGroup } from "./liveEditGroup";

afterEach(() => {
  document.body.replaceChildren();
});

describe("liveEditGroup", () => {
  it("reuses one history group while the same field stays focused", () => {
    const input = document.createElement("input");

    document.body.append(input);
    input.focus();

    const first = liveEditGroup();

    expect(first).toBeTypeOf("symbol");
    expect(liveEditGroup()).toBe(first);
  });

  it("starts a new group for another field and ignores checkboxes", () => {
    const first = document.createElement("input");
    const second = document.createElement("textarea");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    document.body.append(first, second, checkbox);

    first.focus();

    const firstGroup = liveEditGroup();

    second.focus();
    expect(liveEditGroup()).not.toBe(firstGroup);

    checkbox.focus();
    expect(liveEditGroup()).toBeUndefined();
  });
});
