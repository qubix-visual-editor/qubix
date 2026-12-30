import { describe, expect, it } from "vitest";
import * as z from "zod/mini";

import { createEditorCore } from "../core";
import { field } from "../schema";

import {
  defineBlock,
  defineCatalog,
  withCatalogProps,
  createQubixNodeFactory,
  createQubixNodeSchemaFromCatalog,
} from "./blockCatalog";

const title = field.text({ label: "Title", default: "Old" });
const hero = defineBlock({
  type: "hero",
  name: "Hero",
  props: { title, subtitle: title },
  createQubixNode: () => ({ id: "custom", props: { subtitle: "Custom" } }),
});
const patch = {
  hero: {
    title: field.boolean({ label: "Published", responsive: false, default: false }),
    variant: field.text({ label: "Variant", default: "body" }),
  },
};

describe("withCatalogProps", () => {
  it("recompiles factories and schemas without mutating the source", () => {
    const original = defineCatalog([
      hero,
      defineBlock({ type: "other", name: "Other", props: { title } }),
    ]);
    const catalog = withCatalogProps(original, patch);
    const create = createQubixNodeFactory(catalog);
    const block = create("hero");

    expect(block.id).toBe("custom");
    expect(block.props).toEqual({ title: false, subtitle: "Custom", variant: "body" });
    expect(create("hero", { props: { subtitle: "Caller" } }).props.subtitle).toBe("Caller");
    expect(createQubixNodeFactory(original)("hero").props.title).toBe("Old");
    expect(catalog[1]).toBe(original[1]);

    const schema = createQubixNodeSchemaFromCatalog(catalog);

    expect(schema.safeParse(block).success).toBe(true);
    // @ts-expect-error title changed from a string to a boolean
    expect(schema.safeParse(create("hero", { props: { title: "Old" } })).success).toBe(false);
    // @ts-expect-error only hero has a variant
    create("other", { props: { variant: "body" } });
  });

  it("requires a deliberate validator choice for a changed block", () => {
    const original = defineCatalog([{ ...hero, validateSchema: z.object({ title: z.string() }) }]);

    expect(() => withCatalogProps(original, patch)).toThrow(/validateSchema.*hero/);
    expect(() =>
      withCatalogProps(original, patch, { validateSchema: { hero: undefined } }),
    ).toThrow(/hero/);

    const replacement = z.object({ title: z.boolean() });

    expect(
      withCatalogProps(original, patch, { validateSchema: { hero: replacement } })[0]
        .validateSchema,
    ).toBe(replacement);

    const catalog = withCatalogProps(original, patch, { validateSchema: { hero: null } });

    expect(catalog[0].validateSchema).toBeUndefined();
    expect(withCatalogProps(original, {})[0]).toBe(original[0]);

    const core = createEditorCore({ catalog, config: { blocks: [] } });

    core.insert("hero", { title: true });

    const saved = core.getConfig();

    // @ts-expect-error Simulate an invalid external update.
    expect(core.update("custom", { title: "wrong" })).toHaveProperty("error");
    expect(core.getConfig()).toEqual(saved);
    core.undo();
    expect(core.getConfig().blocks).toHaveLength(0);
    core.redo();
    expect(core.getConfig()).toEqual(saved);
    core.dispose();
  });
});
