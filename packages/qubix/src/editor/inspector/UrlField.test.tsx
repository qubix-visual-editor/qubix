import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { UrlField } from "./UrlField";

const imageField = {
  type: "url" as const,
  label: "Hero image",
  accept: ["image/*"],
};

describe("UrlField", () => {
  it("keeps a URL input when upload is missing", () => {
    render(<UrlField field={imageField} value="https://cdn.example/hero.png" onChange={vi.fn()} />);

    expect(screen.getByDisplayValue("https://cdn.example/hero.png")).toBeTruthy();
    expect(screen.queryByLabelText("Upload file")).toBeNull();
  });

  it("shows a preview and uploads a file", async () => {
    const user = userEvent.setup();
    const upload = vi.fn().mockResolvedValue("blob:hero");
    const onChange = vi.fn();
    const { container } = render(
      <UrlField
        field={imageField}
        value="https://cdn.example/hero.png"
        onChange={onChange}
        upload={upload}
      />,
    );

    expect(screen.getByRole("button", { name: "Upload file" })).toBeTruthy();
    expect(container.querySelector("img")).toBeTruthy();

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(["hero"], "hero.png", { type: "image/png" });

    await user.upload(input, file);

    expect(upload).toHaveBeenCalledWith(file);
    expect(onChange).toHaveBeenCalledWith("blob:hero");
  });
});
