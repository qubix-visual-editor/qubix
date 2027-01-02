import { expect, it, vi } from "vitest";

import { positionLinkHint } from "./linkHint";

it("positions one hint per wrapped line and updates its tooltip", () => {
  const layer = document.createElement("div");
  const link = document.createElement("a");

  link.href = "modal://promo";
  link.style.setProperty("--qubix-link-tone", "purple");
  document.body.append(link);

  const computed = vi.spyOn(window, "getComputedStyle").mockReturnValue(link.style);

  vi.spyOn(link, "getClientRects").mockReturnValue([
    new DOMRect(12, 40, 90, 18),
    new DOMRect(12, 60, 55, 18),
  ] as unknown as DOMRectList);

  positionLinkHint(layer, link);

  expect(layer.children).toHaveLength(2);
  expect((layer.children[0] as HTMLElement).style.cssText).toContain("left: 12px");
  expect((layer.children[1] as HTMLElement).style.cssText).toContain("top: 60px");
  expect(layer.dataset.href).toBe("modal://promo");
  expect(layer.style.getPropertyValue("--qubix-link-tone")).toBe("purple");
  expect(layer.style.getPropertyValue("--hint-top")).toBe("11px");

  link.setAttribute("href", "https://example.com");
  link.style.setProperty("--qubix-link-tone", "blue");
  link.style.setProperty("--qubix-link-tone", "blue");
  vi.mocked(link.getClientRects).mockReturnValue([
    new DOMRect(4, 10, 30, 18),
  ] as unknown as DOMRectList);
  positionLinkHint(layer, link);

  expect(layer.children).toHaveLength(1);
  expect(layer.dataset.href).toBe("https://example.com");
  expect(layer.style.getPropertyValue("--qubix-link-tone")).toBe("blue");
  expect(layer.style.getPropertyValue("--hint-top")).toBe("14px");

  positionLinkHint(layer, null);

  expect(layer.children).toHaveLength(0);
  expect(layer).not.toHaveAttribute("data-href");
  link.remove();
  computed.mockRestore();
});
