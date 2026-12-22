import { describe, expect, it } from "vitest";

import { editDeviceValue } from "./responsive";

describe("embedded responsive edits", () => {
  it("keeps a missing desktop value unset", () => {
    expect(editDeviceValue(undefined, "mobile", 322)).toEqual([null, 322]);
    expect(editDeviceValue([null, 322], "mobile", undefined)).toBeUndefined();
  });
  it("splits a shared value and restores inheritance", () => {
    expect(editDeviceValue([600], "mobile", 320)).toEqual([600, 320]);
    expect(editDeviceValue([600, 320], "mobile", undefined)).toEqual([600]);
    expect(editDeviceValue([600, 320], "desktop", 740)).toEqual([740, 320]);
  });
});
