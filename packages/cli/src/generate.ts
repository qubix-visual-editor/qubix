import path from "node:path";

import type { BlockGeneratorOptions, GeneratedBlock, GeneratedFile } from "./types.js";
import { renderComponentTemplate } from "./templates/component.js";
import { renderConfigTemplate } from "./templates/config.js";
import { renderCssStylesTemplate } from "./templates/styles.css.js";
import { renderScssStylesTemplate } from "./templates/styles.scss.js";
import { validateFields } from "./utils/fields.js";
import { toCamelCase, toDisplayName, toLayerAbbrev } from "./utils/naming.js";

export function generateBlock(options: BlockGeneratorOptions): GeneratedBlock {
  const validationError = validateFields(options.fields);
  if (validationError) {
    throw new Error(validationError);
  }

  const blockDir = path.join(options.outputDir, options.blockName);
  const files: GeneratedFile[] = [
    {
      relativePath: path.join(blockDir, `${options.blockName}.config.ts`),
      content: renderConfigTemplate(options.blockName, options.fields),
    },
    {
      relativePath: path.join(blockDir, `${options.blockName}.tsx`),
      content: renderComponentTemplate(
        options.blockName,
        options.nodeType,
        options.fields,
        options.style,
      ),
    },
  ];

  if (options.style === "scss") {
    files.push({
      relativePath: path.join(blockDir, `${options.blockName}.module.scss`),
      content: renderScssStylesTemplate(options.fields),
    });
  }

  if (options.style === "css") {
    files.push({
      relativePath: path.join(blockDir, `${options.blockName}.module.css`),
      content: renderCssStylesTemplate(options.fields),
    });
  }

  return {
    blockDir,
    files,
    registrationSnippet: renderRegistrationSnippet(options),
  };
}

export function toRegistrationImportBase(
  outputDir: string,
  blockName: string,
  cwd: string = process.cwd(),
): string {
  let relative = path.relative(cwd, path.resolve(cwd, outputDir));
  relative = relative.split(path.sep).join("/");

  if (!relative || relative === ".") {
    relative = ".";
  } else if (!relative.startsWith(".")) {
    relative = `./${relative}`;
  }

  return `${relative}/${blockName}/${blockName}`;
}

function renderRegistrationSnippet(options: BlockGeneratorOptions): string {
  const catalogPropsName = `${toCamelCase(options.blockName)}CatalogProps`;
  const variable = `${toCamelCase(options.blockName)}Block`;
  const displayName = toDisplayName(options.blockName);
  const layerAbbrev = toLayerAbbrev(options.blockName);
  const importBase = toRegistrationImportBase(options.outputDir, options.blockName);

  return `import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import { ${options.blockName} } from "${importBase}";
import { ${catalogPropsName} } from "${importBase}.config";

const ${variable} = defineBlock({
  type: ${JSON.stringify(options.nodeType)},
  name: ${JSON.stringify(displayName)},
  description: ${JSON.stringify(`${displayName} custom block`)},
  layerIcon: (
    <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
      ${layerAbbrev}
    </span>
  ),
  getLayerName: () => ${JSON.stringify(displayName)},
  component: ${options.blockName},
  props: ${catalogPropsName},
  createQubixNode: () => ({ layout: { alignment: ["center"] } }),
});

export const catalog = defineCatalog([${variable}]);`;
}
