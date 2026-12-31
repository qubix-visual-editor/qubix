import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import { createQubixNodeRegistry } from "./registry";

import type { QubixNode } from "../validation";

describe("automatic block root props", () => {
  it("passes responsive root attributes without writing them to the document", () => {
    const { renderQubixNode } = createQubixNodeRegistry<QubixNode<"hero", { title: string }>>({
      hero: ({ title, rootProps }) => <section {...rootProps}>{title}</section>,
    });
    const block = {
      id: "h",
      type: "hero" as const,
      props: { title: "Title" },
      layout: {},
      styles: { borderWidth: [1, 3] },
    };
    const { container } = render(renderQubixNode(block, { mode: "mobile" }));

    expect(container.firstChild).toHaveAttribute("data-type", "hero");
    expect(container.firstChild).toHaveStyle({ borderTopWidth: "3px" });
    expect(block.props).toEqual({ title: "Title" });
  });
});
