import { fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { expect, it, vi } from "vitest";

import { HeadingPopover } from "./HeadingPopover";
import { LinkPopover } from "./LinkPopover";
import { useToolbarPopovers } from "./useOptionPopover";

import type { EmbeddedEnvironment } from "../../provider/context";

function Toolbar({ restore = vi.fn(), save = vi.fn() }) {
  const ref = useRef<HTMLDivElement>(null);
  const popover = useToolbarPopovers(ref, restore);
  const environment = { pageConfig: { modals: {} } } as unknown as EmbeddedEnvironment;

  return (
    <div ref={ref} data-rich-text-format-toolbar="">
      <HeadingPopover
        paragraph={false}
        headingLevel={1}
        openUpward={false}
        onSetParagraph={vi.fn()}
        onSetHeading={vi.fn()}
        popover={popover("heading")}
      />
      <LinkPopover
        isLinkActive
        linkHref="/old"
        openUpward={false}
        environment={environment}
        onSetLink={save}
        onUnsetLink={vi.fn()}
        popover={popover("link")}
      />
    </div>
  );
}

it("switches panels without restoring editor focus and dismisses outside", () => {
  const restore = vi.fn();

  render(<Toolbar restore={restore} />);

  const [heading, link] = screen.getAllByRole("button");

  fireEvent.click(heading);
  fireEvent.click(link);
  expect(screen.queryByRole("menu")).toBeNull();
  expect(screen.getByDisplayValue("/old")).toBeTruthy();
  fireEvent.pointerDown(document.body);
  expect(screen.queryByDisplayValue("/old")).toBeNull();
  expect(restore).not.toHaveBeenCalled();
});

it("focuses the active heading, moves with arrows and restores focus on Escape", () => {
  const restore = vi.fn();

  render(<Toolbar restore={restore} />);
  fireEvent.click(screen.getAllByRole("button")[0]);

  const options = screen.getAllByRole("menuitemradio");

  expect(options[1]).toHaveFocus();
  fireEvent.keyDown(options[1], { key: "ArrowDown" });
  expect(options[2]).toHaveFocus();
  fireEvent.keyDown(options[2], { key: "Escape" });
  expect(restore).toHaveBeenCalledOnce();
  expect(screen.queryByRole("menu")).toBeNull();
});

it("starts from the active link and trims the submitted URL", () => {
  const save = vi.fn();

  render(<Toolbar save={save} />);
  fireEvent.click(screen.getAllByRole("button")[1]);

  const input = screen.getByDisplayValue("/old");

  fireEvent.change(input, { target: { value: " /new " } });
  fireEvent.submit(input.closest("form")!);
  expect(save).toHaveBeenCalledWith("/new");
});
