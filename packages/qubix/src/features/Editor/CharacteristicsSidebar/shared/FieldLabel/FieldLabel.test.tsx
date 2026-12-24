import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FieldLabel } from "./FieldLabel";

import styles from "./styles.module.scss";

describe("FieldLabel", () => {
  it("renders label text without a responsive dot by default", () => {
    render(<FieldLabel>Title</FieldLabel>);

    expect(screen.getByText("Title")).toBeTruthy();
    expect(screen.queryByLabelText("Responsive")).toBeNull();
  });

  it("renders a responsive dot when responsive is true", () => {
    render(<FieldLabel responsive>Aspect ratio</FieldLabel>);

    expect(screen.getByText("Aspect ratio")).toBeTruthy();
    expect(screen.getByLabelText("Responsive")).toHaveClass(styles.responsiveIndicator);
  });

  it("renders responsive dot after label text", () => {
    render(<FieldLabel responsive>Aspect ratio</FieldLabel>);

    const indicator = screen.getByLabelText("Responsive");
    expect(indicator.previousSibling?.textContent).toBe("Aspect ratio");
  });

  it("renders responsive dot for inline variant", () => {
    render(
      <FieldLabel variant="inline" responsive>
        Alignment
      </FieldLabel>,
    );

    expect(screen.getByText("Alignment")).toBeTruthy();
    expect(screen.getByLabelText("Responsive")).toHaveClass(styles.responsiveIndicator);
  });
});
