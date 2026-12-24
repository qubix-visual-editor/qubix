import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ImageAspectDisplay } from "./ImageAspectDisplay";

describe("ImageAspectDisplay", () => {
  it("renders aspect chip when aspect is valid", () => {
    render(<ImageAspectDisplay aspect="896x504" />);

    expect(screen.getByText("896 × 504 · 16:9")).toBeTruthy();
  });

  it("renders nothing when aspect is missing", () => {
    const { container } = render(<ImageAspectDisplay aspect={undefined} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when aspect is invalid", () => {
    const { container } = render(<ImageAspectDisplay aspect="invalid" />);

    expect(container).toBeEmptyDOMElement();
  });
});
