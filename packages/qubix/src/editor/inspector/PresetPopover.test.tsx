import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { HeroComboBox } from "./HeroComboBox";

it("dismisses a preset list on an outside touch without changing the value", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();

  render(
    <>
      <div>Layout</div>
      <HeroComboBox label="Padding" presets={["64", "72"]} value="72" onChange={onChange} />
    </>,
  );

  const input = screen.getByRole("combobox");

  await user.click(input);

  const option = await screen.findByRole("option", { name: "64" });

  fireEvent.pointerDown(option, { pointerType: "touch" });
  expect(input.getAttribute("aria-expanded")).toBe("true");
  fireEvent.pointerDown(screen.getByText("Layout"), { pointerType: "touch" });
  await waitFor(() => expect(input.getAttribute("aria-expanded")).toBe("false"));
  expect(input).toHaveValue("72");
  expect(document.activeElement).not.toBe(input);
});
