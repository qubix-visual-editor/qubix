import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "fs";
import path from "path";

import { Extractor, ExtractorConfig, ExtractorLogLevel } from "@microsoft/api-extractor";
import ts from "typescript";

const standaloneRolledTypeEntries = [
  "catalog/index.d.ts",
  "integration/index.d.ts",
  "validation/index.d.ts",
  "schema/typesEntry.d.ts",
  "runtime/typesEntry.d.ts",
  "editor/typesEntry.d.ts",
] as const;

const compositeTypeEntries = {
  "schema/index.d.ts": {
    reexports: ["export * from '../validation/index';"],
    rollupSource: "schema/typesEntry.d.ts",
  },
  "runtime/index.d.ts": {
    reexports: ["export * from '../catalog/index';"],
    rollupSource: "runtime/typesEntry.d.ts",
  },
  "editor.d.ts": {
    reexports: [] as string[],
    rollupSource: "editor/typesEntry.d.ts",
  },
} as const;

const publicTypeEntryFiles = [
  "catalog/index.d.ts",
  "integration/index.d.ts",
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

const mergeCompositeEntry = (
  typesDir: string,
  targetRelativePath: string,
  reexports: readonly string[],
  rollupSourceRelativePath: string,
) => {
  const rolledPath = path.join(typesDir, rollupSourceRelativePath);
  const targetPath = path.join(typesDir, targetRelativePath);
  const rolledContent = stripApiExtractorBanner(readFileSync(rolledPath, "utf-8"));
  const mergedContent =
    reexports.length > 0 ? `${reexports.join("\n")}\n\n${rolledContent}\n` : `${rolledContent}\n`;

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
