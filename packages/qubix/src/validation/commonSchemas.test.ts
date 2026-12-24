import { describe, expect, it } from "vitest";
import * as z from "zod/mini";

import { deviceTupleSchema, qubixLayoutSchema } from "./commonSchemas";

describe("deviceTupleSchema", () => {
  const schema = deviceTupleSchema(z.string());

  it("accepts empty, shared, and per-device tuples", () => {
    expect(schema.safeParse([]).success).toBe(true);
    expect(schema.safeParse(["#fff"]).success).toBe(true);
    expect(schema.safeParse(["#fff", "#000"]).success).toBe(true);
  });

  it("accepts null in device slots", () => {
    expect(schema.safeParse([null]).success).toBe(true);
    expect(schema.safeParse(["#fff", null]).success).toBe(true);
    expect(schema.safeParse([null, "#000"]).success).toBe(true);
  });

  it("rejects tuples longer than 2", () => {
    expect(schema.safeParse(["a", "b", "c"]).success).toBe(false);
  });
});

describe("qubixLayoutSchema maxWidth/height", () => {
  it("accepts nullable number slots without double wrapping", () => {
    expect(
      qubixLayoutSchema.safeParse({
        maxWidth: [null, 200],
        height: [],
      }).success,
    ).toBe(true);
  });
});
