export type Framework = "react" | "vue" | "angular" | "svelte";

export type StyleVariant = "scss" | "css" | "tailwind";

export type FieldType = "text" | "textarea";

export type BlockField = {
  name: string;
  type: FieldType;
  label: string;
  defaultValue: string;
};

export type BlockGeneratorOptions = {
  framework?: Framework;
  blockName: string;
  nodeType: string;
  style: StyleVariant;
  outputDir: string;
  fields: BlockField[];
  dryRun?: boolean;
  force?: boolean;
};

export type GeneratedFile = {
  relativePath: string;
  content: string;
};

export type GeneratedBlock = {
  blockDir: string;
  files: GeneratedFile[];
  registrationSnippet: string;
};
