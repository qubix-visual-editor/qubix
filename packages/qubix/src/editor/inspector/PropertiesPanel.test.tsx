import { t } from "@qubix-editor/locale";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { createSchemaFromFields, field } from "../../schema/editorFields";

import PropertiesPanel from "./PropertiesPanel";

import type { QubixNode } from "../../validation";
import type { EmbeddedEnvironment } from "../provider/context";

it("keeps an invalid nested draft, recovers and updates the open row", async () => {
  const user = userEvent.setup();
  const itemSchema = createSchemaFromFields({ name: field.text({ label: "Name", default: "" }) });
  const schema = createSchemaFromFields({
    items: field.list({ label: "Items", itemSchema, default: [] }),
  });
  const environment = {
    scope: "test",
    mode: "desktop",
    resolvedCatalog: [{ type: "test", schema }],
  } as unknown as EmbeddedEnvironment;
  const items = [{ name: "First" }, { name: "Second" }];
  const block = { id: "test", type: "test", layout: {}, props: { items } } as unknown as QubixNode;
  const patch = vi.fn().mockReturnValueOnce(false).mockReturnValue(true);
  const { container, rerender } = render(
    <PropertiesPanel block={block} environment={environment} onPatch={patch} />,
  );

  expect(container.querySelector("button button")).toBeNull();
  const title = t("lists.itemFallback", { n: 1 });

  await user.click(screen.getByRole("button", { name: t("lists.openItem", { title }) }));
  fireEvent.change(screen.getByDisplayValue("First"), { target: { value: "Invalid" } });
  expect(screen.getByRole("alert")).toBeTruthy();
  fireEvent.change(screen.getByDisplayValue("Invalid"), { target: { value: "Valid" } });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(patch).toHaveBeenLastCalledWith({ props: { items: [{ name: "Valid" }, items[1]] } });
  const valid = { name: "Valid" };
  const updated = { ...block, props: { items: [valid, items[1]] } };

  rerender(<PropertiesPanel block={updated} environment={environment} onPatch={patch} />);
  await user.click(screen.getByRole("button", { name: t("lists.actionsAria", { title }) }));
  await user.click(await screen.findByText(t("lists.moveDown")));
  expect(patch).toHaveBeenLastCalledWith({ props: { items: [items[1], valid] } });
});
