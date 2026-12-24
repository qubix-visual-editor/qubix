import { describe, expect, it } from "vitest";

import { sanitizeRichTextHtml } from "./sanitizeRichTextHtml";

describe("sanitizeRichTextHtml", () => {
  it("keeps marks, links, lists, and tables", () => {
    const html =
      '<p>Hi <strong>bold</strong> <a href="https://example.com" target="_blank">link</a></p>' +
      "<ul><li>one</li><li>two</li></ul>" +
      "<ol><li>first</li></ol>" +
      '<table><tbody><tr><th>A</th><td colspan="2">B</td></tr></tbody></table>';

    expect(sanitizeRichTextHtml(html)).toBe(
      '<p>Hi <strong>bold</strong> <a href="https://example.com" target="_blank" rel="noopener noreferrer">link</a></p>' +
        "<ul><li>one</li><li>two</li></ul>" +
        "<ol><li>first</li></ol>" +
        '<table><tbody><tr><th>A</th><td colspan="2">B</td></tr></tbody></table>',
    );
  });

  it("strips scripts and event handlers via unwrap", () => {
    expect(sanitizeRichTextHtml("<p>ok<script>alert(1)</script></p>")).toBe("<p>ok</p>");
    expect(sanitizeRichTextHtml('<p onclick="alert(1)">x</p>')).toBe("<p>x</p>");
  });

  it("drops unsafe hrefs", () => {
    expect(sanitizeRichTextHtml('<a href="javascript:alert(1)">click</a>')).toBe("click");
    expect(sanitizeRichTextHtml('<a href="https://ok.test">ok</a>')).toBe(
      '<a href="https://ok.test">ok</a>',
    );
  });

  it("keeps modal:// hrefs", () => {
    expect(sanitizeRichTextHtml('<a href="modal://promo">open</a>')).toBe(
      '<a href="modal://promo">open</a>',
    );
  });

  it("keeps action:// hrefs", () => {
    expect(sanitizeRichTextHtml('<a href="action://openModal">open</a>')).toBe(
      '<a href="action://openModal">open</a>',
    );
  });

  it("keeps h1–h3 and unwraps higher headings", () => {
    expect(sanitizeRichTextHtml("<h1>One</h1><h2>Two</h2><h3>Three</h3>")).toBe(
      "<h1>One</h1><h2>Two</h2><h3>Three</h3>",
    );
    expect(sanitizeRichTextHtml("<h4>Four</h4><h6>Six</h6>")).toBe("FourSix");
  });

  it("strips attributes and forbidden children inside headings", () => {
    expect(
      sanitizeRichTextHtml('<h1 id="x" onclick="alert(1)"><img src="x" onerror="alert(1)">Hi</h1>'),
    ).toBe("<h1>Hi</h1>");
  });

  it("keeps safe color spans and strips unsafe styles", () => {
    expect(sanitizeRichTextHtml('<p><span style="color: #f94f0d">Hi</span></p>')).toBe(
      '<p><span style="color: #f94f0d">Hi</span></p>',
    );
    expect(
      sanitizeRichTextHtml('<p><span style="color: rgb(1, 2, 3); font-weight: bold">Hi</span></p>'),
    ).toBe('<p><span style="color: rgb(1, 2, 3)">Hi</span></p>');
    expect(
      sanitizeRichTextHtml('<p><span style="background: url(javascript:alert(1))">Hi</span></p>'),
    ).toBe("<p>Hi</p>");
    expect(sanitizeRichTextHtml('<p><span class="x" id="y">Hi</span></p>')).toBe("<p>Hi</p>");
  });
});
