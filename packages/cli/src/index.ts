#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";

import { confirm, input, select } from "@inquirer/prompts";
import { Command } from "commander";

import { generateBlock } from "./generate.js";
import type { BlockField, BlockGeneratorOptions, Framework, StyleVariant } from "./types.js";
import { createDefaultFields, validateFields } from "./utils/fields.js";
import {
  isValidNodeType,
  isValidPascalCase,
  isValidPropName,
  toNodeType,
  toPascalCase,
} from "./utils/naming.js";

const program = new Command();

program.name("qubix").description("Qubix developer tools");

const createCommand = program.command("create").description("Create Qubix resources");

createCommand
  .command("block")
  .description("Generate a Qubix custom block")
  .argument("[name]", "Block name in PascalCase, e.g. FeatureGridSection")
  .option("--framework <name>", "Target framework: react, vue, angular, svelte")
  .option("-s, --style <style>", "Style variant: scss, css, tailwind", "scss")
  .option("-o, --output <dir>", "Output directory", "./src/blocks")
  .option("--node-type <type>", "Qubix node type id, e.g. docFeatureGridSection")
  .option("--dry-run", "Print generated files without writing them")
  .option("-f, --force", "Overwrite an existing block directory")
  .action(async (name: string | undefined, options: CliOptions) => {
    try {
      const generatorOptions = await resolveGeneratorOptions(name, options);
      const generated = generateBlock(generatorOptions);

      if (generatorOptions.dryRun) {
        printDryRun(generated);
      } else {
        await writeGeneratedBlock(generated, generatorOptions.force ?? false);
        printSuccess(generated);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      console.error(`Error: ${message}`);
      process.exitCode = 1;
    }
  });

type CliOptions = {
  framework?: string;
  style?: string;
  output?: string;
  nodeType?: string;
  dryRun?: boolean;
  force?: boolean;
};

async function resolveGeneratorOptions(
  name: string | undefined,
  options: CliOptions,
): Promise<BlockGeneratorOptions> {
  const framework = await resolveFramework(options.framework);
  const nonInteractive = Boolean(name);
  const blockName = nonInteractive ? resolveBlockNameFromArg(name!) : await resolveBlockName(name);
  const nodeType = nonInteractive
    ? resolveNodeTypeFromOption(options.nodeType, blockName)
    : await resolveNodeType(options.nodeType, blockName);
  const style = nonInteractive
    ? resolveStyle(options.style)
    : await resolveStyleInteractive(options.style);
  const outputDir = path.resolve(
    nonInteractive
      ? (options.output ?? "./src/blocks").trim()
      : await resolveOutputDir(options.output ?? "./src/blocks"),
  );
  const fields = nonInteractive ? createDefaultFields() : await resolveFields();

  return {
    framework,
    blockName,
    nodeType,
    style,
    outputDir,
    fields,
    dryRun: options.dryRun,
    force: options.force,
  };
}

async function resolveFramework(requested?: string): Promise<Framework> {
  if (requested !== undefined) {
    if (
      requested === "svelte" ||
      requested === "vue" ||
      requested === "angular" ||
      requested === "react"
    )
      return requested;

    throw new Error("Invalid framework. Use react, vue, angular, or svelte.");
  }

  let dir = process.cwd();

  while (true) {
    try {
      const pkg = JSON.parse(await fs.readFile(path.join(dir, "package.json"), "utf8"));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
      const react = deps.react || deps["@qubix-editor/react"] || deps["@qubix-editor/editor"];
      const vue = deps.vue || deps["@qubix-editor/vue"];
      const angular = deps["@angular/core"] || deps["@qubix-editor/angular"];
      const svelte = deps.svelte || deps["@qubix-editor/svelte"];

      if (!react && svelte && !angular && !vue) return "svelte";

      if (!react && vue && !angular && !svelte) return "vue";

      if (!react && angular && !vue && !svelte) return "angular";

      return "react";
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }

    const parent = path.dirname(dir);

    if (parent === dir) return "react";

    dir = parent;
  }
}

function resolveBlockNameFromArg(name: string): string {
  const blockName = toPascalCase(name.trim());

  if (!isValidPascalCase(blockName)) {
    throw new Error(`Invalid block name "${name}". Use PascalCase like FeatureGridSection.`);
  }

  return blockName;
}

function resolveNodeTypeFromOption(nodeType: string | undefined, blockName: string): string {
  const normalized = (nodeType ?? toNodeType(blockName)).trim();

  if (!isValidNodeType(normalized)) {
    throw new Error(`Invalid node type "${normalized}". Use camelCase like docFeatureGridSection.`);
  }

  return normalized;
}

async function resolveBlockName(name: string | undefined): Promise<string> {
  const rawName =
    name ??
    (await input({
      message: "Block name (PascalCase)",
      default: "MySection",
      validate: (value) => {
        const normalized = toPascalCase(value.trim());

        return isValidPascalCase(normalized) ? true : "Use PascalCase like FeatureGridSection.";
      },
    }));
  const blockName = toPascalCase(rawName.trim());

  if (!isValidPascalCase(blockName)) {
    throw new Error(`Invalid block name "${rawName}". Use PascalCase like FeatureGridSection.`);
  }

  return blockName;
}

async function resolveNodeType(nodeType: string | undefined, blockName: string): Promise<string> {
  const rawNodeType =
    nodeType ??
    (await input({
      message: "Node type id",
      default: toNodeType(blockName),
      validate: (value) =>
        isValidNodeType(value.trim()) ? true : "Use camelCase like docFeatureGridSection.",
    }));
  const normalized = rawNodeType.trim();

  if (!isValidNodeType(normalized)) {
    throw new Error(
      `Invalid node type "${rawNodeType}". Use camelCase like docFeatureGridSection.`,
    );
  }

  return normalized;
}

function resolveStyle(style: string | undefined): StyleVariant {
  const normalized = (style ?? "scss").trim().toLowerCase();

  if (normalized === "scss" || normalized === "css" || normalized === "tailwind") {
    return normalized;
  }

  throw new Error(`Invalid style "${style}". Use scss, css, or tailwind.`);
}

async function resolveStyleInteractive(style: string | undefined): Promise<StyleVariant> {
  const defaultStyle = resolveStyle(style);

  return select({
    message: "Style variant",
    default: defaultStyle,
    choices: [
      { name: "SCSS modules (recommended)", value: "scss" as const },
      { name: "CSS modules", value: "css" as const },
      { name: "Tailwind", value: "tailwind" as const },
    ],
  });
}

async function resolveOutputDir(output: string): Promise<string> {
  return input({
    message: "Output directory",
    default: output.trim() || "./src/blocks",
  });
}

async function resolveFields(): Promise<BlockField[]> {
  const useDefaults = await confirm({
    message: "Start with default heading + description fields?",
    default: true,
  });

  if (useDefaults) {
    return createDefaultFields();
  }

  const fields: BlockField[] = [];

  while (true) {
    const name = await input({
      message: fields.length === 0 ? "Field name (camelCase)" : "Next field name (camelCase)",
      validate: (value) => {
        const trimmed = value.trim();

        if (!isValidPropName(trimmed)) {
          return 'Use camelCase like "heading".';
        }

        if (fields.some((field) => field.name === trimmed)) {
          return `Field "${trimmed}" already exists.`;
        }

        return true;
      },
    });
    const type = await select({
      message: "Field type",
      choices: [
        { name: "Text", value: "text" as const },
        { name: "Textarea", value: "textarea" as const },
      ],
    });
    const label = await input({
      message: "Field label",
      default: name.charAt(0).toUpperCase() + name.slice(1),
    });
    const defaultValue = await input({
      message: "Default value",
      default: type === "text" ? "Section heading" : "Add a short description for this section.",
    });

    fields.push({
      name: name.trim(),
      type,
      label: label.trim(),
      defaultValue,
    });

    const validationError = validateFields(fields);

    if (validationError) {
      throw new Error(validationError);
    }

    const addAnother = await confirm({
      message: "Add another field?",
      default: false,
    });

    if (!addAnother) {
      break;
    }
  }

  return fields;
}

async function writeGeneratedBlock(
  generated: ReturnType<typeof generateBlock>,
  force: boolean,
): Promise<void> {
  try {
    const stats = await fs.stat(generated.blockDir);

    if (stats.isDirectory() && !force) {
      throw new Error(
        `Directory already exists: ${generated.blockDir}. Use --force to overwrite files.`,
      );
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }

  await fs.mkdir(generated.blockDir, { recursive: true });

  for (const file of generated.files) {
    await fs.writeFile(file.relativePath, file.content, "utf8");
  }
}

function printDryRun(generated: ReturnType<typeof generateBlock>): void {
  console.log(`Would create block in ${generated.blockDir}:\n`);

  for (const file of generated.files) {
    console.log(`--- ${path.relative(process.cwd(), file.relativePath)} ---`);
    console.log(file.content);
    console.log("");
  }

  console.log("Registration snippet:\n");
  console.log(generated.registrationSnippet);
}

function printSuccess(generated: ReturnType<typeof generateBlock>): void {
  console.log("Created Qubix block:\n");

  for (const file of generated.files) {
    console.log(`  ${path.relative(process.cwd(), file.relativePath)}`);
  }

  console.log("\nNext steps:");
  console.log("Register the generated block in your catalog with defineCatalog.");
  console.log("Registration snippet:\n");
  console.log(generated.registrationSnippet);
}

await program.parseAsync(process.argv);
