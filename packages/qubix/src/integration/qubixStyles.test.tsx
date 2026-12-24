import { act, render } from "@testing-library/react";
import { expect, it } from "vitest";

import { withCatalogComponents } from "../runtime/blockCatalog";
import { createQubix } from "../runtime/createQubix";

import { coreQubixNodesCatalog } from "./coreBlocks";

import { Box, Image, RichText, Text } from "./index";

function setContainerWidth(container: HTMLElement, width: number) {
  const viewport = container.querySelector<HTMLElement>("[data-qubix-viewport]")!;
  const canvas = container.querySelector<HTMLElement>("[data-qubix-container]")!;

  Object.defineProperty(viewport, "clientWidth", { configurable: true, value: width });
  Object.defineProperty(canvas, "offsetWidth", { configurable: true, value: width });
  window.dispatchEvent(new Event("resize"));
}

it("renders desktop and mobile styles without mounting the editor on all core blocks", () => {
  const catalog = withCatalogComponents(coreQubixNodesCatalog, {
    box: Box,
    text: Text,
    richText: RichText,
    image: Image,
  });

  const q = createQubix({ catalog });
  const config = {
    version: "1.0.0",
    modals: {},
    blocks: catalog.map((item) => ({
      ...q.createBlock(item.type),
      styles: { borderRadius: [16, 8], opacity: [0.5, null] },
    })),
  };

  const { container } = render(<q.Page config={config} mode="desktop" />);
  const roots = () => Array.from(container.querySelectorAll<HTMLElement>("[data-qubix-root]"));

  act(() => setContainerWidth(container, 1100));
  expect(roots()).toHaveLength(4);

  for (const el of roots()) {
    expect(el.style.borderTopLeftRadius).toBe("16px");
    expect(el.style.opacity).toBe("0.5");
    expect(el.hasAttribute("styles")).toBe(false);
  }

  act(() => setContainerWidth(container, 390));

  for (const el of roots()) {
    expect(el.style.borderTopLeftRadius).toBe("8px");
    expect(el.style.opacity).toBe("");
  }
});
