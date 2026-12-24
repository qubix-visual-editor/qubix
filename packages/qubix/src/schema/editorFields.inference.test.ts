/* eslint-disable @typescript-eslint/no-unused-vars */
import { describe, it } from "vitest";

import { createSchemaFromFields, field, type InferPropsFromFieldDefinitions } from "./editorFields";

type ExpectAssignableTo<T, U extends T> = U;
type ExpectNotUnknown<T> = unknown extends T ? never : T;

// Top-level props: InferFieldValue must preserve concrete field types.
const topLevelCatalog = {
  title: field.text({ label: "Title", default: "Hero" }),
  description: field.textarea({ label: "Description", default: "Text" }),
  variant: field.select({
    label: "Variant",
    options: ["primary", "secondary"] as const,
    default: "primary",
    responsive: false,
  }),
  isVisible: field.boolean({ label: "Visible", default: true, responsive: false }),
  accent: field.color({ label: "Accent", default: "#ff0000", responsive: false }),
  align: field.select({
    label: "Align",
    options: ["left", "center", "right"] as const,
    default: ["left", "center"] as const,
  }),
} as const;

type TopLevelProps = InferPropsFromFieldDefinitions<typeof topLevelCatalog>;

const _topLevelChecks: [
  ExpectAssignableTo<string, TopLevelProps["title"]>,
  ExpectAssignableTo<string, TopLevelProps["description"]>,
  ExpectAssignableTo<"primary" | "secondary", TopLevelProps["variant"]>,
  ExpectAssignableTo<boolean, TopLevelProps["isVisible"]>,
  ExpectAssignableTo<string, TopLevelProps["accent"]>,
  ExpectAssignableTo<
    readonly [] | readonly [string | null] | readonly [string | null, string | null],
    TopLevelProps["align"]
  >,
] = undefined as never;

// List items: types are inferred via zod itemSchema, not InferFieldValue.
const textImageItemSchema = createSchemaFromFields({
  name: field.text({ label: "Name", default: "Company" }),
  image: field.url({
    accept: ["image/*"],
    label: "Image",
    default: "https://placehold.jp/3d4070/ffffff/150x150.png",
    responsive: false,
  }),
});

const textImageCatalog = {
  items: field.list({
    label: "Items",
    itemSchema: textImageItemSchema,
    default: [{ name: "Acme", image: "https://placehold.jp/3d4070/ffffff/150x150.png" }],
  }),
} as const;

type TextImageItem = InferPropsFromFieldDefinitions<typeof textImageCatalog>["items"][number];

const _textImageChecks: [
  ExpectAssignableTo<string, TextImageItem["name"]>,
  // Known gap: list item inference for url + accept is still unknown.
  // @ts-expect-error list item inference for url + accept is still unknown
  ExpectAssignableTo<string, TextImageItem["image"]>,
] = undefined as never;

// Regression: select / boolean / color inside list items must not degrade to unknown.
const richItemSchema = createSchemaFromFields({
  icon: field.select({
    label: "Icon",
    options: ["A", "B"] as const,
    default: "A",
    responsive: false,
  }),
  flag: field.boolean({ label: "Flag", default: true, responsive: false }),
  color: field.color({ label: "Color", default: "#000000", responsive: false }),
});

const richItemCatalog = {
  items: field.list({
    label: "Items",
    itemSchema: richItemSchema,
    default: [{ icon: "A", flag: true, color: "#000000" }],
  }),
} as const;

type RichItem = InferPropsFromFieldDefinitions<typeof richItemCatalog>["items"][number];

const _richItemChecks: [
  ExpectNotUnknown<RichItem["icon"]>,
  ExpectAssignableTo<string, RichItem["icon"]>,
  ExpectAssignableTo<boolean, RichItem["flag"]>,
  ExpectAssignableTo<string, RichItem["color"]>,
] = undefined as never;

// Numeric select options should stay a number in list items (not unknown).
const numericItemSchema = createSchemaFromFields({
  columns: field.select({
    label: "Columns",
    options: [1, 2] as const,
    default: 1,
    responsive: false,
  }),
});

const numericItemCatalog = {
  items: field.list({
    label: "Items",
    itemSchema: numericItemSchema,
    default: [{ columns: 1 }],
  }),
} as const;

type NumericItem = InferPropsFromFieldDefinitions<typeof numericItemCatalog>["items"][number];

const _numericItemChecks: [
  ExpectNotUnknown<NumericItem["columns"]>,
  ExpectAssignableTo<number, NumericItem["columns"]>,
] = undefined as never;

// Known gap: field.number still erases schema type in list item inference.
const numberItemSchema = createSchemaFromFields({
  count: field.number({ label: "Count", default: 3, responsive: false }),
});

const numberItemCatalog = {
  items: field.list({
    label: "Items",
    itemSchema: numberItemSchema,
    default: [{ count: 3 }],
  }),
} as const;

type NumberItem = InferPropsFromFieldDefinitions<typeof numberItemCatalog>["items"][number];

// @ts-expect-error list item inference for field.number is still unknown
const _numberItemChecks: ExpectAssignableTo<number, NumberItem["count"]> = undefined as never;

const trackAspectImageCatalog = {
  url: field.url({
    accept: ["image/*"],
    label: "Image",
    trackAspect: true,
    default: [{ url: "https://placehold.jp/3d4070/ffffff/896x504.png" }],
  }),
} as const;

type TrackAspectImageProps = InferPropsFromFieldDefinitions<typeof trackAspectImageCatalog>;

const _trackAspectImageChecks: [
  ExpectAssignableTo<
    | readonly []
    | readonly [{ url: string; aspect?: string | undefined } | null]
    | readonly [
        { url: string; aspect?: string | undefined } | null,
        { url: string; aspect?: string | undefined } | null,
      ],
    TrackAspectImageProps["url"]
  >,
] = undefined as never;

describe("editorFields type inference", () => {
  it("keeps InferPropsFromFieldDefinitions regressions under typecheck", () => {
    void [
      _topLevelChecks,
      _textImageChecks,
      _richItemChecks,
      _numericItemChecks,
      _numberItemChecks,
      _trackAspectImageChecks,
    ];
  });
});
