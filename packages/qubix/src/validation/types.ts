import * as z from "zod/mini";

import { walkBlockTree } from "../document/blockTreeTraversal";
import { variableName } from "../document/variables";

import {
  qubixLayoutSchema,
  deviceLayoutSchema,
  deviceTupleSchema,
  idSchema,
  layoutSchema,
  pageSeoSchema,
  pageSettingsSchema,
  textAlignSchema,
  attrSchema,
} from "./schemas";
import { qubixStylesSchema } from "./styles";

const _empty = {};

/** Device tuple: [] cleared, [desktop] shared, [desktop, mobile] per-device; slots may be null */
export type DeviceTuple<T> = readonly [] | readonly [T | null] | readonly [T | null, T | null];

export function isDeviceTuple<T = unknown>(value: unknown): value is DeviceTuple<T> {
  return Array.isArray(value) && value.length <= 2;
}

export type Layout = z.infer<typeof layoutSchema>;

export type TextAlign = z.infer<typeof textAlignSchema>;

export type DeviceLayout = z.infer<typeof deviceLayoutSchema>;

export type QubixLayout = z.infer<typeof qubixLayoutSchema>;

export type PageSeo = z.infer<typeof pageSeoSchema>;

export type Attrs = z.infer<typeof attrSchema>;

export type AttrsPatch = Attrs | undefined;

export const qubixNodeSchema = z.object({
  type: z.string(),
  id: idSchema,
  layout: qubixLayoutSchema,
  styles: z.optional(qubixStylesSchema),
  layerTitle: z.optional(z.string()),
  props: z.any(),
  attrs: z.optional(attrSchema),
});

type QubixNodeBase = z.infer<typeof qubixNodeSchema>;

export type QubixNode<T extends string = string, P extends object = typeof _empty> = Omit<
  QubixNodeBase,
  "type" | "props" | "children"
> & {
  type: T;
  props: P;
  children?: QubixNode[];
};

export const MODAL_WIDTH_VALUES = [400, 600, 800] as const;

export type ModalWidth = (typeof MODAL_WIDTH_VALUES)[number];

export const DEFAULT_MODAL_WIDTH: ModalWidth = 600;

export const modalWidthSchema = z.union([z.literal(400), z.literal(600), z.literal(800)]);

export function isModalWidth(value: unknown): value is ModalWidth {
  return value === 400 || value === 600 || value === 800;
}

export function resolveModalWidth(width: unknown): ModalWidth {
  return isModalWidth(width) ? width : DEFAULT_MODAL_WIDTH;
}

export const modalConfigSchema = z.object({
  blocks: z.array(qubixNodeSchema),
  title: z.optional(z.string()),
  width: z.optional(modalWidthSchema),
});

// z.record silently drops the valid string key "__proto__".
const variablesSchema = z.custom<Record<string, string>>(
  (value) =>
    value !== null &&
    typeof value === "object" &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null) &&
    Object.entries(value).every(
      ([key, entry]) => variableName.test(key) && typeof entry === "string",
    ),
);

export const pageConfigSchema = z.object({
  version: z.string(),
  vars: z.optional(variablesSchema),
  createdAt: z.optional(z.iso.datetime()),
  updatedAt: z.optional(z.iso.datetime()),
  blocks: z.array(qubixNodeSchema),
  modals: z.record(z.string(), modalConfigSchema),
  pageSettings: z.optional(pageSettingsSchema),
});

export type PageConfig = z.infer<typeof pageConfigSchema>;

export type ModalConfig = z.infer<typeof modalConfigSchema>;

export type ModalConfigWithQubixNodes<Node extends QubixNode = QubixNode> = Omit<
  ModalConfig,
  "blocks"
> & {
  blocks: Node[];
};

export type PageConfigWithQubixNodes<Node extends QubixNode = QubixNode> = Omit<
  PageConfig,
  "blocks" | "modals"
> & {
  blocks: Node[];
  modals: Record<string, ModalConfigWithQubixNodes<Node>>;
};

export type EditorSchemaContract<Node extends QubixNode = QubixNode> = {
  blockSchema: z.ZodMiniType<Node>;
  pageConfigSchema: z.ZodMiniType<PageConfigWithQubixNodes<Node>>;
  qubixSchemas: Record<string, [z.ZodMiniObject, Node["props"]]>;
};

export function createPageConfigSchema<Node extends QubixNode>(
  blockSchema: z.ZodMiniType<Node>,
  qubixSchemas: Record<string, [z.ZodMiniObject, Node["props"]]>,
): EditorSchemaContract<Node> {
  const typedModalConfigSchema = z.extend(modalConfigSchema, {
    blocks: z.array(blockSchema),
  });
  const typedPageConfigSchema = z
    .extend(pageConfigSchema, {
      blocks: z.array(blockSchema),
      modals: z.record(z.string(), typedModalConfigSchema),
    })
    .check(
      z.superRefine((page, ctx) => {
        // Commands address blocks by ID across the page and every modal.
        const ids = new Set<string>();

        function scan(blocks: QubixNode[], prefix: string[]) {
          walkBlockTree(blocks, ({ block, path }) => {
            if (ids.has(block.id)) {
              ctx.addIssue({
                code: "custom",
                message: "Duplicate block ID: " + block.id,
                path: [
                  ...prefix,
                  ...path.flatMap((index, i) => [i === 0 ? "blocks" : "children", index]),
                  "id",
                ],
              });
            }

            ids.add(block.id);
          });
        }

        scan(page.blocks, []);

        for (const [id, modal] of Object.entries(page.modals)) scan(modal.blocks, ["modals", id]);
      }),
    );

  return {
    blockSchema,
    pageConfigSchema: typedPageConfigSchema as z.ZodMiniType<PageConfigWithQubixNodes<Node>>,
    qubixSchemas,
  };
}

export { deviceTupleSchema };
