import { describe, expect, it } from "vitest";

import { canvasChromeStyles, resolveContainerOverlayVariant } from "../styles";

describe("canvasChromeStyles", () => {
  const tailwindPattern = /\b(bg-|border-|before:|after:|hover:)/;

  it("exports SCSS module class names, not tailwind utility strings", () => {
    expect(canvasChromeStyles.selectionOverlaySelected).toBeTruthy();
    expect(canvasChromeStyles.selectionOverlayHover).toBeTruthy();
    expect(canvasChromeStyles.selectionOverlayDropTarget).toBeTruthy();
    expect(canvasChromeStyles.sizeResizeHandleSide).toBeTruthy();
    expect(canvasChromeStyles.paddingResizeHandleSide).toBeTruthy();

    for (const className of Object.values(canvasChromeStyles)) {
      expect(className).not.toMatch(tailwindPattern);
    }
  });
});

describe("resolveContainerOverlayVariant", () => {
  it("prioritizes drop over selected and hover", () => {
    expect(
      resolveContainerOverlayVariant({
        isDropTarget: true,
        isSelected: true,
        isHovered: true,
      }),
    ).toBe("drop");
  });

  it("returns selected when not a drop target", () => {
    expect(
      resolveContainerOverlayVariant({
        isDropTarget: false,
        isSelected: true,
        isHovered: true,
      }),
    ).toBe("selected");
  });

  it("returns hover when only hovered", () => {
    expect(
      resolveContainerOverlayVariant({
        isDropTarget: false,
        isSelected: false,
        isHovered: true,
      }),
    ).toBe("hover");
  });

  it("returns false when nothing is active", () => {
    expect(
      resolveContainerOverlayVariant({
        isDropTarget: false,
        isSelected: false,
        isHovered: false,
      }),
    ).toBe(false);
  });
});
