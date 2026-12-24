import { render } from "@testing-library/react";
import { expect, it } from "vitest";

import { withCatalogComponents } from "../runtime/blockCatalog";
import { createQubix } from "../runtime/createQubix";

import { coreQubixNodesCatalog } from "./coreBlocks";

import { Box, Image, RichText, Text } from "./index";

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

  const { container, rerender } = render(<q.Page config={config} mode="desktop" />);
  const roots = () => Array.from(container.querySelectorAll<HTMLElement>("[data-qubix-root]"));

  expect(roots()).toHaveLength(4);

  for (const el of roots()) {
    expect(el.style.borderTopLeftRadius).toBe("16px");
    expect(el.style.opacity).toBe("0.5");
    expect(el.hasAttribute("styles")).toBe(false);
  }

  rerender(<q.Page config={config} mode="mobile" />);

  for (const el of roots()) {
    expect(el.style.borderTopLeftRadius).toBe("8px");
    expect(el.style.opacity).toBe("");
  }
});
