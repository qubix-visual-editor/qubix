import assert from "node:assert/strict";
import test from "node:test";
import { overview, previousTag, render } from "./notes.mjs";

const editor = "packages/qubix/src/editor.ts";
const mcp = "packages/mcp/src/index.ts";
const change = (subject, paths = [editor], body = "") => ({
  sha: "a".repeat(40),
  subject,
  paths,
  body,
});
const notes = (...commits) => render("1.0.4", "v1.0.2", commits);

test("only earlier stable tags published in all four packages qualify", () => {
  const versions = { "1.0.1": {}, "1.0.2": {}, "1.0.3": {}, "1.0.4": {}, "1.0.5": {} };
  const tags = ["server-v1.0.5", "v1.0.5", "v1.0.4", "v1.0.3", "v1.0.2-rc.1", "v1.0.2", "v1.0.1"];
  assert.equal(
    previousTag("1.0.4", tags, [versions, versions, versions, { "1.0.2": {} }]),
    "v1.0.2",
  );
  assert.equal(previousTag("1.0.1", tags, [versions]), undefined);
  assert.equal(previousTag("1.0.10", tags, [versions]), "v1.0.5");
});

test("groups by type and affected paths, even when scopes differ", () => {
  const text = notes(
    change("feat(catalog): Share catalog", [editor, mcp, "apps/website/src/page.ts"]),
    change("fix: Repair imports", ["packages/locale/src/index.ts"]),
    change("perf(cli): Speed up generation", ["packages/cli/src/index.ts"]),
    change("Improve toolbar"),
    change("feat: Support gestures"),
    change("feat: Add icons"),
  );
  assert.match(text, /Features\n\n### Editor · MCP\n\n- Share catalog/);
  assert.equal(text.match(/Share catalog/g).length, 1);
  assert.match(text, /Bug fixes\n\n### Locale/);
  assert.match(text, /Performance\n\n### CLI/);
  assert.match(text, /Improvements\n\n### Editor/);
  assert.match(text, /Support gestures[^\n]*\n- Add icons/);
  assert.match(text, /commit\/a{40}/);
  assert.match(text, /compare\/v1\.0\.2\.\.\.v1\.0\.4/);
});

test("breaking changes take priority and internal body text stays private", () => {
  const text = notes(
    change("feat!: Drop legacy events"),
    change("refactor(editor): Rename props", [editor], "BREAKING CHANGE: private context"),
  );
  assert.match(text, /^## ⚠️ Breaking changes/);
  assert.match(text, /Drop legacy events/);
  assert.match(text, /Rename props/);
  assert.doesNotMatch(text, /private context|Features|Improvements/);
});

test("exclude non-package work, docs, CI and tests even with package scopes", () => {
  const text = notes(
    ...[
      "apps/website/src/demo.ts",
      "apps/docs/intro.md",
      ".github/workflows/test.yml",
      "packages/brand/src/index.ts",
      "packages/qubix/src/button.test.tsx",
      "packages/mcp/README.md",
      "packages/cli/src/__tests__/cli.ts",
    ].map((path) => change("feat(editor): Hidden", [path])),
    ...["ci", "chore", "style", "docs", "test", "build"].map((type) => change(type + ": Hidden")),
  );
  assert.doesNotMatch(text, /Hidden|Features/);
  assert.match(text, /No package changes/);
  for (const name of ["locale", "cli", "mcp", "editor"])
    assert(text.includes("package/@qubix-editor/" + name + "/v/1.0.4"));
});

test("commit subjects cannot inject markdown links, images or mentions", () => {
  const text = notes(change("fix: [read](https://example.org) ![image](x) @everyone <img>"));
  assert.doesNotMatch(text, /\[read\]\(|!\[image\]|@everyone|<img>/);
});

test("the first nine-package release retains the last complete legacy baseline", () => {
  const versions = { "1.0.2": {}, "1.1.0": {} };
  const registries = [...Array(4).fill(versions), ...Array(5).fill({})];
  const tags = ["v1.1.0", "v1.0.2"];
  assert.equal(previousTag("1.1.1", tags, registries), "v1.0.2");
  assert.equal(previousTag("1.1.1", tags, Array(9).fill(versions)), "v1.1.0");
  const text = render("1.1.0", "v1.0.2", [
    change("feat: Render saved pages", [
      "packages/vue/src/index.ts",
      "packages/angular/src/index.ts",
    ]),
  ]);
  assert.match(text, /Upgrading from 1\.0\.x[\s\S]*Vue · Angular[\s\S]*Render saved pages/);
  assert.equal(text.match(/npmjs.com\/package\//g).length, 9);
  assert(!notes().includes("Upgrading from"));
});

test("the overview heading becomes the release title without duplicating it in the notes", () => {
  const { title } = overview("1.1.0");
  assert.equal(title, "Qubix 1.1.0 — Native React, Vue & Angular Support");
  assert(!render("1.1.0", "v1.0.2", []).includes(title));
  assert.equal(overview("1.0.4").title, "Qubix v1.0.4");
});

test("Svelte joins after the nine-package release", () => {
  const versions = { "1.1.0": {}, "1.1.1": {} };
  const registries = [...Array(9).fill(versions), {}];
  assert.equal(previousTag("1.1.2", ["v1.1.1", "v1.1.0"], registries), "v1.1.0");
  const text = render("1.1.1", "v1.1.0", [
    change("feat: Support Svelte", ["packages/svelte/src/runtime.ts"]),
  ]);
  assert.match(text, /### Svelte/);
  assert.equal(text.match(/npmjs.com\/package\//g).length, 10);
});
