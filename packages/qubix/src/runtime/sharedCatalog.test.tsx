import { render } from "@testing-library/react";
import { expect, it } from "vitest";

import { coreQubixNodesCatalog, withCatalogProps } from "../catalog";
import { createEditorCore } from "../core";
import { Box, Text, RichText, Image } from "../integration";
import { field } from "../schema";

import { withCatalogComponents } from "./blockCatalog";
import { createQubix } from "./createQubix";

it("round-trips the same page between core and the React runtime", () => {
  const variant = field.select({
    label: "Variant",
    options: ["body", "heading"] as const,
    default: ["body"],
  });
  const definitions = withCatalogProps(coreQubixNodesCatalog, {
    text: { variant },
    richText: { variant },
  });
  const core = createEditorCore({ catalog: definitions, config: { blocks: [] } });
  const text = core.insert("text", { text: "Hello" });

  if ("error" in text) throw Error(text.error.message);

  expect(core.update(text.id, { variant: ["heading"] })).toBe(true);

  const catalog = withCatalogComponents(definitions, {
    box: Box,
    text: Text,
    richText: RichText,
    image: Image,
  });

  expect(catalog[1].schema).toBe(definitions[1].schema);

  const runtime = createQubix({ catalog });
  const page = runtime.validateConfig(JSON.parse(JSON.stringify(core.getConfig())));

  if (!page.success) throw page.error;

  const { container } = render(<runtime.Page config={page.data} mode="desktop" />);

  expect(container.querySelector('[data-text][data-variant="heading"]')?.textContent).toBe("Hello");

  const edited = runtime.createBlock("richText", { props: { variant: ["body"] } });
  const config = { ...page.data, blocks: [...page.data.blocks, edited] };

  expect(core.setConfig(config)).toBe(true);
  expect(core.getConfig()).toEqual(config);

  const invalid = JSON.parse(JSON.stringify(config));

  invalid.blocks[0].props.variant = ["invalid"];
  expect(runtime.validateConfig(invalid).success).toBe(false);
  expect(core.setConfig(invalid)).toHaveProperty("error");
  expect(core.getConfig()).toEqual(config);
  core.dispose();
});
