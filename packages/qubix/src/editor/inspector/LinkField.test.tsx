import { en, registerLocale } from "@qubix-editor/locale";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { LinkField } from "./LinkField";

import type { LinkEditorFieldMetadata } from "../../schema/editorFields";
import type { EmbeddedEnvironment } from "../provider/context";

registerLocale("en", en);

const environment = {
  pageConfig: { modals: {} },
  actionNames: [],
} as unknown as EmbeddedEnvironment;

it("keeps a missing modal link visible and lets an optional link be removed", () => {
  const onChange = vi.fn();
  const field = { type: "link", label: "Link", isOptional: true } satisfies LinkEditorFieldMetadata;

  render(
    <LinkField
      field={field}
      value={{ href: "modal://removed-modal", isNewTab: false }}
      onChange={onChange}
      environment={environment}
    />,
  );

  expect(screen.getByRole("radio", { name: "Modal" })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Modal not found (removed-modal)");
  fireEvent.click(screen.getByRole("button", { name: "Remove link" }));
  expect(onChange).toHaveBeenCalledWith(undefined);
});

it("does not offer link removal for a required field", () => {
  render(
    <LinkField
      field={{ type: "link", label: "Link", isOptional: false }}
      value={{ href: "modal://removed-modal", isNewTab: false }}
      onChange={vi.fn()}
      environment={environment}
    />,
  );

  expect(screen.queryByRole("button", { name: "Remove link" })).toBeNull();
});

it("keeps a stale modal selected when other modals are available", () => {
  render(
    <LinkField
      field={{ type: "link", label: "Link", isOptional: true }}
      value={{ href: "modal://removed-modal", isNewTab: false }}
      onChange={vi.fn()}
      environment={
        {
          pageConfig: { modals: { available: { title: "Available modal" } } },
          actionNames: [],
        } as unknown as EmbeddedEnvironment
      }
    />,
  );

  expect(screen.getByRole("status").textContent).toBe("Modal not found (removed-modal)");
  expect(screen.getByRole("button", { name: "removed-modal Modal" })).toBeTruthy();
});
