import { describe, expect, it } from "vitest";

import { htmlToPlainText } from "./htmlToPlainText";

describe("htmlToPlainText", () => {
  it("strips tags and decodes basic entities", () => {
    expect(htmlToPlainText("<p>Hello&nbsp;<strong>world</strong></p>")).toBe("Hello world");
  });

  it("collapses whitespace", () => {
    expect(htmlToPlainText("<p>One</p><p>Two</p>")).toBe("One Two");
  });
});
