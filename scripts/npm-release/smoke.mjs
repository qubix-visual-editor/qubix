import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { build } from "esbuild";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { read, write } from "./release.mjs";

const { version } = read("release/manifest.json");
const archive = (key) => resolve("release/qubix-editor-" + key + "-" + version + ".tgz");
const dirs = [];
function install(...args) {
  const cwd = mkdtempSync(tmpdir() + "/qubix-test-");
  dirs.push(cwd);
  write(cwd + "/package.json", { private: true, type: "module" });
  execFileSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", ...args], {
    cwd,
    stdio: "inherit",
  });
  return cwd;
}
try {
  const cwd = install(
    archive("locale"),
    archive("editor"),
    archive("react"),
    archive("cli"),
    "react@19",
    "react-dom@19",
    "zod@4",
    "@types/react@19",
    "@types/react-dom@19",
  );
  assert.equal(read(cwd + "/node_modules/@qubix-editor/locale/package.json").version, version);
  const imports = [
    "locale",
    "locale/ru",
    ...["core", "catalog", "validation", "schema", "editor", "integration", "runtime"].map(
      (key) => "editor/" + key,
    ),
  ];
  const source = imports
    .map(
      (key, i) =>
        "import * as p" + i + ' from "@qubix-editor/' + key + '"; console.log(p' + i + ");",
    )
    .join("\n");
  writeFileSync(cwd + "/consumer.ts", source + '\nexport * from "@qubix-editor/react/runtime";');
  for (const adapter of ["vue", "angular", "svelte"]) {
    const peers =
      adapter === "svelte"
        ? ["svelte@5"]
        : adapter === "vue"
          ? ["vue@3.5"]
          : ["@angular/core@20.3", "@angular/common@20.3", "@angular/platform-browser@20.3"];
    const app = install(...["locale", "core", "overlay", adapter].map(archive), "zod@4", ...peers);
    for (const entry of ["runtime", "renderer"]) {
      const result = await build({
        absWorkingDir: app,
        conditions: ["browser"],
        plugins:
          adapter === "svelte"
            ? [
                {
                  name: "compile-svelte",
                  setup(builder) {
                    builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
                      const { compile } = await import("svelte/compiler");
                      return {
                        contents: compile(readFileSync(path, "utf8"), { filename: path }).js.code,
                      };
                    });
                  },
                },
              ]
            : [],
        stdin: {
          contents: 'export * from "@qubix-editor/' + adapter + "/" + entry + '";',
          resolveDir: app,
        },
        bundle: true,
        format: "esm",
        splitting: true,
        outdir: "out",
        write: false,
        metafile: true,
      });
      const inputs = Object.keys(result.metafile.inputs);
      assert.equal(
        inputs.some((path) => path.includes("@qubix-editor/overlay/")),
        entry === "runtime",
        adapter + " " + entry,
      );
      assert(!inputs.some((path) => path.includes("node_modules/react/")), adapter);
    }
  }
  execFileSync(
    resolve("node_modules/.bin/tsc"),
    [
      "--noEmit",
      "--strict",
      "--skipLibCheck",
      "--module",
      "esnext",
      "--moduleResolution",
      "bundler",
      "--target",
      "es2022",
      "consumer.ts",
    ],
    { cwd, stdio: "inherit" },
  );
  await build({
    absWorkingDir: cwd,
    entryPoints: ["consumer.ts"],
    bundle: true,
    outdir: "out",
    write: false,
  });
  await build({
    absWorkingDir: cwd,
    stdin: {
      contents: imports
        .slice(2)
        .map((key) => 'console.log(require("@qubix-editor/' + key + '"));')
        .join("\n"),
      resolveDir: cwd,
    },
    bundle: true,
    outdir: "out",
    write: false,
  });
  execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      'import "@qubix-editor/locale"; import "@qubix-editor/locale/ru";',
    ],
    { cwd },
  );
  for (const file of ["server-imports.mjs", "server-loader.mjs"])
    copyFileSync("packages/qubix/checks/" + file, cwd + "/" + file);
  execFileSync(process.execPath, [resolve(cwd, "server-imports.mjs")], { cwd, stdio: "inherit" });
  const cli = install(archive("cli"));
  for (const args of [["--help"], ["create", "--help"]])
    execFileSync(cli + "/node_modules/.bin/qubix", args, { cwd: cli });
  const mcp = install(archive("mcp"));
  const client = new Client({ name: "release-test", version: "1.0.0" });
  try {
    await client.connect(
      new StdioClientTransport({ command: mcp + "/node_modules/.bin/qubix-mcp", cwd: mcp }),
    );
    assert.equal(client.getServerVersion()?.version, version);
    assert((await client.listTools()).tools.length > 0);
  } finally {
    await client.close();
  }
  console.log("Verified all ten installed packages", version);
} finally {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
}
