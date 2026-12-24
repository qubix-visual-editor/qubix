import * as z from "zod/mini";

import {
  createSchemaAndDefaultsFromFields,
  createSchemaFromFields,
  field,
  type FieldDefinitionsMap,
  type InferPropsFromFieldDefinitions,
} from "@/schema";

export const DEFAULT_RICH_TEXT_CONTENT =
  "<p>Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since 1966, when designers at Letraset and James Mosley, the librarian at St Bride Printing Library in London, took a 1914 Cicero translation and scrambled it to make dummy text for Letraset's Body Type sheets. It has survived not only many decades, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised thanks to these sheets and more recently with desktop publishing software like Aldus PageMaker and Microsoft Word including versions of Lorem Ipsum.</p>";

export const richTextCatalogProps = {
  content: field.textarea({
    label: "Content",
    default: DEFAULT_RICH_TEXT_CONTENT,
  }),
  color: field.color({
    label: "Color",
  }),
  textAlign: field.select({
    label: "Text align",
    options: ["left", "center", "right", "justify"] as const,
    display: "iconToggle",
    iconVariant: "text",
  }),
} as const satisfies FieldDefinitionsMap;

export type RichTextProps = InferPropsFromFieldDefinitions<typeof richTextCatalogProps>;

export const richTextPropsSchema = createSchemaFromFields(
  richTextCatalogProps,
) as z.ZodMiniType<RichTextProps>;

export const { defaultProps: defaultRichTextProps } =
  createSchemaAndDefaultsFromFields(richTextCatalogProps);
