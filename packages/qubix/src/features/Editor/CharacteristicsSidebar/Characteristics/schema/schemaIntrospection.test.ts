import { describe, expect, it } from "vitest";
import * as z from "zod/mini";

import { getArrayElementSchema, getObjectShape, getSchemaShape } from "./schemaIntrospection";

describe("schemaIntrospection", () => {
  it("gets object shape from zod object", () => {
    const schema = z.object({
      title: z.string(),
      count: z.number(),
    });

    expect(Object.keys(getSchemaShape(schema))).toEqual(["title", "count"]);
  });

  it("gets array element schema from zod array", () => {
    const itemSchema = z.object({ title: z.string() });
    const schema = z.array(itemSchema);

    expect(getArrayElementSchema(schema)).toBeTruthy();
  });

  it("unwraps default schemas when reading shape and array element", () => {
    const itemSchema = z.object({ title: z.string() });

    expect(Object.keys(getSchemaShape(z._default(itemSchema, { title: "Default" })))).toEqual([
      "title",
    ]);
    expect(getArrayElementSchema(z._default(z.array(itemSchema), []))).toBeTruthy();
  });

  it("returns empty/undefined for non-record schema", () => {
    expect(getSchemaShape("invalid")).toEqual({});
    expect(getArrayElementSchema("invalid")).toBeUndefined();
  });

  it("returns object shape only for object schemas", () => {
    const shape = getObjectShape(
      z._default(
        z.optional(
          z.object({
            title: z.string(),
          }),
        ),
        { title: "Default" },
      ),
    );

    expect(shape).toBeTruthy();
    expect(Object.keys(shape ?? {})).toEqual(["title"]);
    expect(getObjectShape(z.string())).toBeUndefined();
  });
});
