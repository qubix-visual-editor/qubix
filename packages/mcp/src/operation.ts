import { z } from "zod";

const id = z.string().min(1);
const ids = z.array(id).min(1);
const props = z.record(z.string(), z.unknown());
const position = { after: id.optional(), modalId: id.optional() };

const ref = z
  .string()
  .regex(/^[A-Za-z][A-Za-z0-9_]*$/)
  .optional()
  .describe("Name this result. Use $name as an ID in later operations.");

const direction = z.union([z.literal(-1), z.literal(1)]);

const patch = z.strictObject({
  props: props.optional(),
  layout: props.optional(),
  styles: props.optional(),
  attrs: z.array(z.object({ key: z.string(), value: z.string() })).optional(),
  layerTitle: z.string().optional(),
  children: z.array(props).optional(),
});

export const operation = z.discriminatedUnion("op", [
  z.strictObject({
    op: z.literal("insert"),
    type: id,
    props: props.optional(),
    inside: id.optional(),
    ...position,
    ref,
  }),

  z.strictObject({ op: z.literal("update"), id, props }),
  z.strictObject({ op: z.literal("patch"), id, changes: patch }),
  z.strictObject({ op: z.literal("patchMany"), ids, changes: patch }),

  z.strictObject({ op: z.literal("duplicate"), id, ref }),
  z.strictObject({ op: z.literal("remove"), id }),
  z.strictObject({ op: z.literal("move"), id, direction }),
  z.strictObject({ op: z.literal("moveMany"), ids, direction }),
  z.strictObject({ op: z.literal("rename"), id, title: z.string() }),
  z.strictObject({ op: z.literal("duplicateMany"), ids }),
  z.strictObject({ op: z.literal("removeMany"), ids }),

  z.strictObject({ op: z.literal("group"), ids, ref }),
  z.strictObject({ op: z.literal("ungroup"), id }),
  z.strictObject({ op: z.literal("paste"), id, ...position, ref }),

  z.strictObject({
    op: z.literal("drop"),
    item: z.union([
      z.object({ type: z.literal("layer"), id, ids }),
      z.object({ type: z.literal("component"), componentType: id }),
    ]),
    target: z.object({
      id: id.optional(),
      modalId: id.optional(),
      side: z.enum(["before", "after", "inside"]),
    }),
    ref,
  }),

  z.strictObject({
    op: z.literal("toggleVisibility"),
    id,
    mode: z.enum(["desktop", "mobile"]).optional(),
    ids: ids.optional(),
  }),

  z.strictObject({
    op: z.literal("saveVariable"),
    name: id,
    value: z.string(),
    original: id.optional(),
  }),
  z.strictObject({ op: z.literal("removeVariable"), name: id }),

  z.strictObject({ op: z.literal("createModal"), title: z.string().optional(), ref }),
  z.strictObject({ op: z.literal("renameModal"), id, title: z.string() }),
  z.strictObject({ op: z.literal("removeModal"), id }),

  z.strictObject({ op: z.literal("insertTemplate"), templateId: id, ...position }),
]);

export type Operation = z.infer<typeof operation>;
