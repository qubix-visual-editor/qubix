import { describe, expect, it } from "vitest";

import { isEditorAreaActive, isEditorElement, isInputElement } from "./domUtils";

describe("isEditorAreaActive", () => {
  it("returns true when the preview area itself is focused", () => {
    const area = document.createElement("main");
    area.setAttribute("data-preview-area", "");
    document.body.appendChild(area);
    area.focus();

    const areaRef = { current: area };

    expect(isEditorAreaActive(areaRef)).toBe(true);

    area.remove();
  });

  it("returns true when focus is inside the preview area", () => {
    const area = document.createElement("main");
    area.setAttribute("data-preview-area", "");
    const block = document.createElement("div");
    block.setAttribute("data-qubix-node-id", "block-1");
    block.tabIndex = 0;
    area.appendChild(block);
    document.body.appendChild(area);
    block.focus();

    const areaRef = { current: area };

    expect(isEditorAreaActive(areaRef)).toBe(true);

    area.remove();
  });

  it("returns true for elements inside the preview area via isEditorElement", () => {
    const area = document.createElement("main");
    area.setAttribute("data-preview-area", "");
    const block = document.createElement("div");
    area.appendChild(block);
    document.body.appendChild(area);

    expect(isEditorElement(block)).toBe(true);

    area.remove();
  });

  it("returns false when focus is outside the preview area", () => {
    const area = document.createElement("main");
    area.setAttribute("data-preview-area", "");
    const sidebar = document.createElement("aside");
    document.body.appendChild(area);
    document.body.appendChild(sidebar);
    sidebar.focus();

    const areaRef = { current: area };

    expect(isEditorAreaActive(areaRef)).toBe(false);

    area.remove();
    sidebar.remove();
  });
});

describe("isInputElement", () => {
  it("returns true for input elements", () => {
    const input = document.createElement("input");
    document.body.appendChild(input);

    expect(isInputElement(input)).toBe(true);

    input.remove();
  });

  it("returns true for textarea elements", () => {
    const textarea = document.createElement("textarea");
    document.body.appendChild(textarea);

    expect(isInputElement(textarea)).toBe(true);

    textarea.remove();
  });

  it("returns true for contenteditable true", () => {
    const span = document.createElement("span");
    span.setAttribute("contenteditable", "true");
    document.body.appendChild(span);

    expect(isInputElement(span)).toBe(true);

    span.remove();
  });

  it("returns true for contenteditable plaintext-only", () => {
    const span = document.createElement("span");
    span.setAttribute("contenteditable", "plaintext-only");
    document.body.appendChild(span);

    expect(isInputElement(span)).toBe(true);

    span.remove();
  });

  it("returns false for non-editable elements", () => {
    const div = document.createElement("div");
    document.body.appendChild(div);

    expect(isInputElement(div)).toBe(false);

    div.remove();
  });
});
