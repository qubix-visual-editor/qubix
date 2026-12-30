import * as z from "zod/mini";

export {
  qubixLayoutSchema,
  deviceLayoutSchema,
  deviceTupleSchema,
  idSchema,
  layoutSchema,
  linkSchema,
  textAlignSchema,
  attrSchema,
} from "./commonSchemas";

import { qubixLayoutSchema } from "./commonSchemas";

export const pageSeoRobotsSchema = z.enum([
  "index,follow",
  "noindex,follow",
  "index,nofollow",
  "noindex,nofollow",
]);

export const pageSeoOgTypeSchema = z.enum(["website", "article", "product"]);

export const pageSeoTwitterCardSchema = z.enum(["summary", "summary_large_image"]);

export const pageSeoOgSchema = z.object({
  title: z.optional(z.string()),
  description: z.optional(z.string()),
  image: z.optional(z.string()),
  type: z.optional(pageSeoOgTypeSchema),
});

export const pageSeoTwitterSchema = z.object({
  card: z.optional(pageSeoTwitterCardSchema),
  title: z.optional(z.string()),
  description: z.optional(z.string()),
  image: z.optional(z.string()),
});

export const pageSeoSchema = z.object({
  title: z.optional(z.string()),
  description: z.optional(z.string()),
  canonicalUrl: z.optional(z.string()),
  robots: z.optional(pageSeoRobotsSchema),
  og: z.optional(pageSeoOgSchema),
  twitter: z.optional(pageSeoTwitterSchema),
});

export const pageSettingsSchema = z.object({
  layout: z.optional(qubixLayoutSchema),
  seo: z.optional(pageSeoSchema),
});
