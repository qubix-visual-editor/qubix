import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "fs";
import path from "path";

import { Extractor, ExtractorConfig, ExtractorLogLevel } from "@microsoft/api-extractor";
import ts from "typescript";

const standaloneRolledTypeEntries = [
  "core/typesEntry.d.ts",
  "catalog/index.d.ts",
  "integration/index.d.ts",
  "native/index.d.ts",
  "validation/index.d.ts",
  "schema/typesEntry.d.ts",
  "runtime/typesEntry.d.ts",
  "editor/typesEntry.d.ts",
] as const;
const compositeTypeEntries = {
  "core/index.d.ts": {
    reexports: [],
    rollupSource: "core/typesEntry.d.ts",
  },
  "schema/index.d.ts": {
    reexports: ["export * from '../validation/index.js';"],
    rollupSource: "schema/typesEntry.d.ts",
  },
  "runtime/index.d.ts": {
    reexports: [],
    rollupSource: "runtime/typesEntry.d.ts",
  },
  "editor.d.ts": {
    reexports: [
      "export type { CreateQubixNodeFromCatalog, QubixNodeCatalogItem } from './runtime/index.js';",
      "export type {",
      "  CatalogTemplate,",
      "  QubixCatalogGroup,",
      "  RenderModalParams,",
      "  SupportsHeightFn,",
      "  UploadFileHandler,",
      "  ValidateConfigFn,",
      "  ValidateConfigInput,",
      "} from './runtime/index.js';",
    ],
    rollupSource: "editor/typesEntry.d.ts",
  },
} as const;
const publicTypeEntryFiles = [
  "core/index.d.ts",
  "catalog/index.d.ts",
  "integration/index.d.ts",
  "native/index.d.ts",
  "validation/index.d.ts",
  "schema/index.d.ts",
  "runtime/index.d.ts",
  "editor.d.ts",
] as const;

const stripApiExtractorBanner = (content: string): string => {
  return content.replace(/^\/\*\*[\s\S]*?\*\/\s*/m, "").trim();
};

const getCompilerOptions = (tsconfigPath: string): Record<string, unknown> => {
  const absoluteTsconfigPath = path.resolve(tsconfigPath);
  const config = ts.readConfigFile(absoluteTsconfigPath, ts.sys.readFile).config as {
    compilerOptions?: Record<string, unknown>;
  };
  const compilerOptions: Record<string, unknown> = {
    ...(config.compilerOptions ?? {}),
    noEmit: false,
    declaration: true,
    emitDeclarationOnly: true,
    skipLibCheck: true,
  };

  if (/preserve/i.test(String(compilerOptions.module))) {
    compilerOptions.module = "ESNext";
  }

  return compilerOptions;
};

const rollupEntry = (options: {
  packageRoot: string;
  tsconfigPath: string;
  typesDir: string;
  entryRelativePath: string;
  compilerOptions: Record<string, unknown>;
}) => {
  const entryPath = path.join(options.typesDir, options.entryRelativePath);

  if (!existsSync(entryPath)) {
    throw new Error(`[rollup-public-api-types] Missing entry: ${entryPath}`);
  }

  const extractorConfig = ExtractorConfig.prepare({
    configObject: {
      projectFolder: options.packageRoot,
      mainEntryPointFilePath: entryPath,
      compiler: {
        tsconfigFilePath: options.tsconfigPath,
        overrideTsconfig: {
          $schema: "http://json.schemastore.org/tsconfig",
          compilerOptions: options.compilerOptions,
        },
      },
      apiReport: { enabled: false },
      docModel: { enabled: false },
      tsdocMetadata: { enabled: false },
      dtsRollup: {
        enabled: true,
        publicTrimmedFilePath: entryPath,
      },
      messages: {
        compilerMessageReporting: {
          default: { logLevel: ExtractorLogLevel.None },
        },
        extractorMessageReporting: {
          default: { logLevel: ExtractorLogLevel.None },
        },
      },
    },
    configObjectFullPath: path.join(options.packageRoot, "api-extractor.json"),
    packageJsonFullPath: path.join(options.packageRoot, "package.json"),
  });
  const result = Extractor.invoke(extractorConfig, {
    localBuild: false,
    showVerboseMessages: false,
    showDiagnostics: false,
  });

  if (!result.succeeded) {
    throw new Error(`[rollup-public-api-types] Failed to rollup ${options.entryRelativePath}`);
  }
};
const editorSharedTypeNames = [
  "CatalogTemplate",
  "CreateQubixNodeFromCatalog",
  "QubixCatalogGroup",
  "QubixNodeCatalogItem",
  "RenderModalParams",
  "SupportsHeightFn",
  "UploadFileHandler",
  "ValidateConfigFn",
  "ValidateConfigInput",
] as const;
const editorSharedTypeImports = [
  "import type { CreateQubixNodeFromCatalog, QubixNodeCatalogItem } from './runtime/index.js';",
  "import type {",
  "  CatalogTemplate,",
  "  QubixCatalogGroup,",
  "  RenderModalParams,",
  "  SupportsHeightFn,",
  "  UploadFileHandler,",
  "  ValidateConfigFn,",
  "  ValidateConfigInput,",
  "} from './runtime/index.js';",
].join("\n");

const findDeclarationEnd = (content: string, start: number): number => {
  let depth = 0;

  for (let index = start; index < content.length; index += 1) {
    const char = content[index];

    if (char === "{" || char === "(" || char === "[") {
      depth += 1;

      continue;
    }

    if (char === "}" || char === ")" || char === "]") {
      depth = Math.max(0, depth - 1);

      continue;
    }

    if (char === ";" && depth === 0) {
      return index + 1;
    }
  }

  throw new Error(`[rollup-public-api-types] Unterminated declaration at ${start}`);
};

const removeTypeDeclaration = (content: string, name: string, prefix = "export "): string => {
  const markers = [`${prefix}declare type ${name}`, `${prefix}declare interface ${name}`];

  for (const marker of markers) {
    const start = content.indexOf(marker);

    if (start === -1) {
      continue;
    }

    const nextChar = content[start + marker.length];

    if (nextChar && ![" ", "<", "="].includes(nextChar)) {
      continue;
    }

    const end = findDeclarationEnd(content, start);
    const trailingNewlines = content.slice(end).match(/^\n+/)?.[0].length ?? 0;

    return `${content.slice(0, start)}${content.slice(end + trailingNewlines)}`;
  }

  throw new Error(`[rollup-public-api-types] Missing type ${name} in rollup`);
};

const rewriteEditorRolledTypes = (rolledContent: string): string => {
  const withoutSharedExports = editorSharedTypeNames.reduce(
    (content, name) => removeTypeDeclaration(content, name),
    rolledContent,
  );

  return `${editorSharedTypeImports}\n\n${withoutSharedExports}`;
};

const mergeCompositeEntry = (
  typesDir: string,
  targetRelativePath: string,
  reexports: readonly string[],
  rollupSourceRelativePath: string,
) => {
  const rolledPath = path.join(typesDir, rollupSourceRelativePath);
  const targetPath = path.join(typesDir, targetRelativePath);
  const rolledContent = stripApiExtractorBanner(readFileSync(rolledPath, "utf-8"));

  let rewrittenContent = rolledContent;

  if (targetRelativePath === "editor.d.ts")
    rewrittenContent = rewriteEditorRolledTypes(rolledContent);

  // Generic factory callbacks must reference one declaration across entry points.
  if (targetRelativePath === "runtime/index.d.ts" || targetRelativePath === "core/index.d.ts") {
    const isRuntime = targetRelativePath === "runtime/index.d.ts";
    const name = "CreateQubixNodeFromCatalog";
    const body = removeTypeDeclaration(rolledContent, name, isRuntime ? "export " : "");
    const source = "'../catalog/index.js'";
    const reexport = isRuntime ? `export type { ${name} } from ${source};\n` : "";

    rewrittenContent = `import type { ${name} } from ${source};\n${reexport}\n${body}`;
  }

  const mergedContent =
    reexports.length > 0
      ? `${reexports.join("\n")}\n\n${rewrittenContent}\n`
      : `${rewrittenContent}\n`;

  writeFileSync(targetPath, mergedContent);
};

const removeEmptyDirs = (dir: string) => {
  if (!existsSync(dir)) {
    return;
  }

  for (const entry of readdirSync(dir)) {
    const entryPath = path.join(dir, entry);

    if (statSync(entryPath).isDirectory()) {
      removeEmptyDirs(entryPath);
    }
  }

  if (readdirSync(dir).length === 0) {
    rmSync(dir, { recursive: true, force: true });
  }
};

const pruneNonPublicTypeFiles = (typesDir: string) => {
  const keepFiles = new Set(publicTypeEntryFiles.map((entry) => path.join(typesDir, entry)));

  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const entryPath = path.join(dir, entry);

      if (statSync(entryPath).isDirectory()) {
        walk(entryPath);

        continue;
      }

      if (!entryPath.endsWith(".d.ts") || keepFiles.has(entryPath)) {
        continue;
      }

      rmSync(entryPath, { force: true });
    }
  };

  walk(typesDir);
  removeEmptyDirs(typesDir);
};

export const rollupPublicApiTypes = (
  packageRoot: string,
  typesDir: string,
  tsconfigPath: string,
) => {
  const absoluteTypesDir = path.resolve(typesDir);
  const absolutePackageRoot = path.resolve(packageRoot);
  const absoluteTsconfigPath = path.resolve(tsconfigPath);
  const compilerOptions = getCompilerOptions(absoluteTsconfigPath);

  for (const entry of standaloneRolledTypeEntries) {
    rollupEntry({
      packageRoot: absolutePackageRoot,
      tsconfigPath: absoluteTsconfigPath,
      typesDir: absoluteTypesDir,
      entryRelativePath: entry,
      compilerOptions,
    });
  }

  for (const [targetRelativePath, config] of Object.entries(compositeTypeEntries)) {
    mergeCompositeEntry(
      absoluteTypesDir,
      targetRelativePath,
      config.reexports,
      config.rollupSource,
    );
  }

  pruneNonPublicTypeFiles(absoluteTypesDir);
};
