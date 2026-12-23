// @vitest-environment happy-dom
import { buildListEditableTextPath } from "@qubix-editor/editor/integration";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { qubix } from "./websiteRuntime";

afterEach(cleanup);

it.each([
  ["shadcnDropdownMenu", "items", "label"],
  ["docFeaturesSection", "items", "title"],
  ["docCanvasShowcaseSection", "items", "title"],
  ["docCompareSection", "rows", "against"],
  ["docFooterSection", "links", "label"],
  ["docHeroSection", "stack", "name"],
  ["docIntegrationsSection", "packages", "name"],
  ["docIntegrationsSection", "packages", "version"],
] as const)("preserves the editable element when %s %s.%s changes", (type, list, field) => {
  const block = qubix.createBlock(type);
  const page = (text: string) => {
    const updated = structuredClone(block);
    const items = Reflect.get(updated.props, list);
    if (!Array.isArray(items)) throw new Error(`Missing list: ${list}`);
    items[1][field] = text;
    const config = { version: "1.0.0", blocks: [updated], modals: {} };
    return <qubix.Page config={config} mode="desktop" />;
  };
  const { baseElement, rerender } = render(page("A"));
  if (type === "shadcnDropdownMenu") {
    fireEvent.pointerDown(screen.getByRole("button"), { button: 0 });
  }
  const path = buildListEditableTextPath(list, field, 1);
  const target = () => baseElement.querySelector(`[data-editable-text="${path}"]`);
  const original = target();
  expect(original?.textContent).toBe("A");
  rerender(page("AB"));
  expect(target()).toBe(original);
  expect(original?.textContent).toBe("AB");
});
