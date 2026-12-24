import { fireEvent, render, screen } from "@testing-library/react";
import { fork } from "effector";
import { Provider } from "effector-react";
import { describe, expect, it, vi } from "vitest";

import { QubixProvider } from "@/integration";
import { VERSION } from "@/version";

import { $pageConfig } from "../../../../models";

import { LinkSection, type LinkSectionValue } from "./LinkSection";

function renderLinkSection({
  link,
  actions = {},
  actionNames = [],
  modals = {},
  onChange = vi.fn(),
}: {
  link?: LinkSectionValue;
  actions?: Record<string, () => void>;
  actionNames?: string[];
  modals?: Record<string, { title?: string }>;
  onChange?: (value: LinkSectionValue | undefined) => void;
}) {
  const scope = fork({
    values: [
      [
        $pageConfig,
        {
          version: VERSION,
          blocks: [],
          modals: Object.fromEntries(
            Object.entries(modals).map(([id, modal]) => [id, { ...modal, blocks: [] }]),
          ),
          pageSettings: {
            layout: undefined,
          },
        },
      ],
    ],
  });

  render(
    <Provider value={scope}>
      <QubixProvider data={{ actions, actionNames }}>
        <LinkSection link={link} onChange={onChange} />
      </QubixProvider>
    </Provider>,
  );

  return { onChange };
}

describe("LinkSection", () => {
  it("serializes selected runtime event as action:// link", () => {
    const onChange = vi.fn();
    renderLinkSection({ actionNames: ["openModal"], onChange });

    fireEvent.click(screen.getByRole("radio", { name: /event/i }));

    expect(onChange).toHaveBeenCalledWith({
      href: "action://openModal",
      isNewTab: false,
    });
  });

  it("clears action link when switching back to URL", () => {
    const onChange = vi.fn();
    renderLinkSection({
      actionNames: ["openModal"],
      link: { href: "action://openModal", isNewTab: false },
      onChange,
    });

    fireEvent.click(screen.getByRole("radio", { name: "URL" }));

    expect(onChange).toHaveBeenCalledWith({ href: "", isNewTab: false });
  });

  it("does not show action options when actionNames are not configured", () => {
    renderLinkSection({ actions: { addToWishlist: vi.fn() } });

    expect(screen.queryByRole("radio", { name: /event/i })).toBeNull();
  });

  it("normalizes actionNames before rendering type options", () => {
    const onChange = vi.fn();
    renderLinkSection({ actionNames: [" addToCart ", "addToCart", ""], onChange });

    fireEvent.click(screen.getByRole("radio", { name: /event/i }));

    expect(onChange).toHaveBeenCalledWith({
      href: "action://addToCart",
      isNewTab: false,
    });
  });

  it("serializes selected modal as modal:// link", () => {
    const onChange = vi.fn();
    renderLinkSection({
      modals: { promo: { title: "Promo modal" } },
      onChange,
    });

    fireEvent.click(screen.getByRole("radio", { name: /modal/i }));

    expect(onChange).toHaveBeenCalledWith({
      href: "modal://promo",
      isNewTab: false,
    });
  });

  it("hides open in new tab for action links", () => {
    renderLinkSection({
      actionNames: ["openModal"],
      link: { href: "action://openModal", isNewTab: false },
    });

    expect(screen.queryByRole("button", { name: /open in new tab/i })).not.toBeInTheDocument();
  });

  it("shows a warning when the URL value does not look like a link", () => {
    renderLinkSection({
      link: { href: "not a link", isNewTab: false },
    });

    expect(screen.getByText(/does not look like a link/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter link/i)).toHaveAttribute("aria-invalid", "true");
  });

  it("does not warn for valid URL values", () => {
    renderLinkSection({
      link: { href: "https://example.com", isNewTab: false },
    });

    expect(screen.queryByText(/does not look like a link/i)).toBeNull();
  });
});
