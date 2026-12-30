import { t } from "@qubix-editor/locale";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import * as z from "zod/mini";

import { defineBlock, defineCatalog } from "../../catalog";
import { withCatalogComponents } from "../../runtime/blockCatalog";
import { createSchemaFromFields, field } from "../../schema/editorFields";
import { deviceTupleSchema, type QubixNode } from "../../validation";

import PropertiesPanel from "./PropertiesPanel";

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
  screen.getByRole("button", { name: t("lists.actionsAria", { title }) }).focus();
  await user.keyboard("{Enter}");
  await user.click(await screen.findByText(t("lists.moveDown")));
  expect(patch).toHaveBeenLastCalledWith({ props: { items: [items[1], valid] } });
});

it("binds custom controls by path and writes to the current list row after reordering", async () => {
  const user = userEvent.setup();
  const image = field.custom({ schema: z.string(), label: "Image", default: "" });
  const itemSchema = createSchemaFromFields({ image });
  const definitions = defineCatalog([
    defineBlock({
      type: "hero",
      name: "Hero",
      props: {
        image,
        hidden: field.custom({ schema: z.string(), label: "Hidden", visibility: false }),
        absent: field.custom({ schema: z.string(), label: "Unbound" }),
        background: field.unwrapObject({ label: "Background", itemSchema }),
        slides: field.list({ label: "Slides", itemSchema }),
      },
    }),
  ]);
  const catalog = withCatalogComponents(
    definitions,
    { hero: () => null },
    {
      hero: {
        fields: {
          image: ({ path }) => <span>{path}</span>,
          hidden: () => <span>Hidden renderer</span>,
          "background.image": ({ path }) => <span>{path}</span>,
          "slides.image": ({ getProp, setProp, name, path }) => (
            <button type="button" onClick={() => setProp(name, "new")}>
              {path + " " + String(getProp(name))}
            </button>
          ),
        },
      },
    },
  );
  const environment = {
    scope: "test",
    mode: "desktop",
    resolvedCatalog: catalog,
  } as unknown as EmbeddedEnvironment;
  const patch = vi.fn().mockReturnValue(true);
  const first = { image: "first" };
  const second = { image: "second" };

  function panel(slides: { image: string }[]) {
    const block = {
      id: "test",
      type: "hero",
      layout: {},
      props: { image: "main", background: { image: "bg" }, slides },
    };

    return <PropertiesPanel block={block} environment={environment} onPatch={patch} />;
  }

  const { rerender } = render(panel([first, second]));

  expect(screen.getByText("image")).toBeTruthy();
  expect(screen.getByText("background.image")).toBeTruthy();
  expect(screen.queryByText("Hidden renderer")).toBeNull();
  expect(screen.queryByText("Unbound")).toBeNull();

  const title = t("lists.itemFallback", { n: 2 });

  await user.click(screen.getByRole("button", { name: t("lists.openItem", { title }) }));
  await user.click(screen.getByText("slides.image second"));
  expect(patch).toHaveBeenLastCalledWith({ props: { slides: [first, { image: "new" }] } });
  rerender(panel([second, first]));
  await user.click(screen.getByText("slides.image first"));
  expect(patch).toHaveBeenLastCalledWith({ props: { slides: [second, { image: "new" }] } });
});

it("binds custom values to the active device and respects conditional visibility", () => {
  const definitions = defineCatalog([
    defineBlock({
      type: "hero",
      name: "Hero",
      props: {
        aspect: field.custom({
          label: "Aspect",
          schema: deviceTupleSchema(z.string()),
          responsive: true,
          when: ({ getProp }) => getProp("aspect") !== "hidden",
        }),
      },
    }),
  ]);
  const catalog = withCatalogComponents(
    definitions,
    { hero: () => null },
    {
      hero: {
        fields: {
          aspect: ({ value, setValue }) => (
            <button type="button" onClick={() => setValue("square")}>
              {String(value)}
            </button>
          ),
        },
      },
    },
  );
  const environment = {
    scope: "test",
    mode: "mobile",
    resolvedCatalog: catalog,
  } as unknown as EmbeddedEnvironment;
  const patch = vi.fn().mockReturnValue(true);

  function panel(mobile: string) {
    const block = { id: "test", type: "hero", layout: {}, props: { aspect: ["wide", mobile] } };

    return <PropertiesPanel block={block} environment={environment} onPatch={patch} />;
  }

  const { rerender } = render(panel("portrait"));

  fireEvent.click(screen.getByText("portrait"));
  expect(patch).toHaveBeenLastCalledWith({ props: { aspect: ["wide", "square"] } });
  rerender(panel("hidden"));
  expect(screen.queryByText("Aspect")).toBeNull();
});
