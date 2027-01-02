import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  mkdirSync,
  copyFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const fixtures = fileURLToPath(new URL(".", import.meta.url));
const workspace = resolve(fixtures, "../..");
const temp = mkdtempSync(join(tmpdir(), "qubix-adapters-"));

const install = (cwd, ...deps) =>
  execFileSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", ...deps], {
    cwd,
    stdio: "inherit",
  });

const init = (dir) =>
  writeFileSync(join(dir, "package.json"), JSON.stringify({ type: "module", private: true }));

try {
  init(temp);

  const archives = {};

  for (const name of ["core", "locale", "overlay", "vue", "svelte", "angular", "qubix", "react"]) {
    const file = execFileSync(
      "npm",
      ["pack", "--silent", "--ignore-scripts", "--pack-destination", temp],
      { cwd: join(workspace, "packages", name), encoding: "utf8" },
    ).trim();

    archives[name] = join(temp, file);
  }

  install(temp, "playwright-core@1.55.0");
  copyFileSync(join(fixtures, "check.mjs"), join(temp, "check.mjs"));

  for (const name of ["vue", "svelte", "angular", "react"]) {
    const cwd = join(temp, name);

    mkdirSync(cwd);
    init(cwd);

    const run = (bin, args) =>
      execFileSync(join(cwd, "node_modules/.bin", bin), args, { cwd, stdio: "inherit" });
    const peers =
      name === "react"
        ? [archives.qubix, "react@19", "react-dom@19", "zod@4"]
        : name === "svelte"
          ? [
              "svelte@5",
              "@sveltejs/vite-plugin-svelte@6",
              "@sveltejs/kit@2",
              "@sveltejs/adapter-static@3",
            ]
          : name === "vue"
            ? ["vue@3.5"]
            : [
                "@angular/core@20.3",
                "@angular/common@20.3",
                "@angular/compiler@20.3",
                "@angular/platform-browser@20.3",
                "@angular/platform-server@20.3",
                "rxjs@7",
              ];

    install(
      cwd,
      archives.locale,
      ...(name === "react" ? [] : [archives.core, archives.overlay]),
      archives[name],
      "vite@7.3.1",
      "typescript@5.9.3",
      ...peers,
    );

    const entry = name + ".ssr.js";

    for (const file of ["ssr.js", entry, "vite.ssr.js"])
      copyFileSync(join(fixtures, file), join(cwd, file));

    if (name === "svelte") {
      for (const file of ["App.svelte", "Hero.svelte", "Modal.svelte", "published.js"])
        copyFileSync(join(fixtures, file), join(cwd, file));
    }

    const useVite = name !== "angular";

    if (useVite)
      run("vite", ["build", "--config", "vite.ssr.js", "--ssr", entry, "--logLevel", "error"]);

    execFileSync(process.execPath, [useVite ? "server/" + entry : entry], {
      cwd,
      stdio: "inherit",
    });
    console.log(name, "SSR OK");

    if (name === "react") continue;

    const lock = JSON.parse(readFileSync(join(cwd, "package-lock.json"), "utf8"));

    for (const path of Object.keys(lock.packages))
      assert.doesNotMatch(
        path,
        /node_modules\/(?:@types\/)?(?:react|react-dom|@qubix-editor\/(?:editor|react)|@tiptap\/react)$/,
      );

    for (const file of ["index.html", "page.js", "vite.config.js"])
      copyFileSync(join(fixtures, file), join(cwd, file));
    copyFileSync(join(fixtures, name + ".js"), join(cwd, "app.js"));
    writeFileSync(
      join(cwd, "test.ts"),
      readFileSync(join(fixtures, "types.fixture.ts"), "utf8").replaceAll(
        "@qubix-editor/vue/",
        `@qubix-editor/${name}/`,
      ),
    );

    run("tsc", [
      "--strict",
      "--noUncheckedSideEffectImports",
      "--noEmit",
      "--module",
      "esnext",
      "--target",
      "es2022",
      "--moduleResolution",
      "bundler",
      "test.ts",
    ]);

    run("vite", ["build", "--logLevel", "error"]);

    if (name === "svelte") {
      const file = join(cwd, "index.html");

      writeFileSync(
        file,
        readFileSync(file, "utf8").replace(
          "<main></main>",
          "<main>" + readFileSync(join(cwd, "published.html"), "utf8") + "</main>",
        ),
      );
    }

    copyFileSync(join(fixtures, name + ".published.js"), join(cwd, "app.js"));
    run("vite", [
      "build",
      "--mode",
      "published",
      "--base",
      "./",
      "--outDir",
      "dist/published",
      "--logLevel",
      "error",
    ]);

    if (name === "svelte") {
      cpSync(join(fixtures, "kit"), cwd, { recursive: true });
      execFileSync(
        process.execPath,
        [
          join(workspace, "packages/cli/dist/index.js"),
          "create",
          "block",
          "Hero",
          "--style",
          "css",
        ],
        { cwd },
      );
      run("vite", ["build", "--logLevel", "error"]);
      assert.match(readFileSync(join(cwd, "build/index.html"), "utf8"), /Generated hero/);
      console.log("SvelteKit prerender with CLI block OK");
    }
  }

  const checks = ["check.mjs"];

  if (process.env.QUBIX_WEBSITE_DIST) checks.push(resolve(process.env.QUBIX_WEBSITE_DIST));

  execFileSync(process.execPath, checks, { cwd: temp, stdio: "inherit" });

  if (process.env.QUBIX_DEMO_URL) {
    copyFileSync(join(fixtures, "rooms.mjs"), join(temp, "rooms.mjs"));
    execFileSync(process.execPath, ["rooms.mjs"], { cwd: temp, stdio: "inherit" });
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
