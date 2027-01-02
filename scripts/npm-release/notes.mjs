import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { nameOf, packages, parts } from "./release.mjs";

const repo = "https://github.com/qubix-visual-editor/qubix";
const labels = {
  editor: "Editor",
  locale: "Locale",
  cli: "CLI",
  mcp: "MCP",
  core: "Core",
  overlay: "Overlay",
  react: "React",
  vue: "Vue",
  angular: "Angular",
  svelte: "Svelte",
};
const legacyKeys = ["editor", "locale", "cli", "mcp"];
const keys = [...legacyKeys, ...Object.keys(labels).filter((key) => !legacyKeys.includes(key))];
const sections = {
  breaking: "⚠️ Breaking changes",
  feat: "✨ Features",
  fix: "🐛 Bug fixes",
  perf: "⚡ Performance",
  other: "🛠 Improvements",
};

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
}

// A tag may have been a dry run or a failed release. Only count complete releases.
export function previousTag(version, tags, registries) {
  const target = parts(version);
  return tags.find((tag) => {
    if (!/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag)) return false;
    const candidate = tag.slice(1);
    const diff = parts(candidate)
      .map((part, i) => part - target[i])
      .find(Boolean);
    // The 1.1.0 release predates the Svelte adapter.
    const legacy = /^1\.0\./.test(candidate);
    return (
      diff < 0 &&
      registries.every(
        (versions, i) =>
          (legacy && i >= legacyKeys.length) ||
          (candidate === "1.1.0" && keys[i] === "svelte") ||
          Object.hasOwn(versions, candidate),
      )
    );
  });
}

async function baseline(version) {
  const tags = git("tag", "--merged", "HEAD", "--sort=-version:refname", "--list", "v*").split(
    "\n",
  );
  const registries = await Promise.all(
    keys.map(async (key) => {
      const name = nameOf(key);
      const result = await fetch("https://registry.npmjs.org/" + name.replace("/", "%2f"), {
        signal: AbortSignal.timeout(15000),
      });
      if (result.status === 404 && version === "1.1.0" && !legacyKeys.includes(key)) return {};
      if (result.status === 404 && version === "1.2.0" && key === "svelte") return {};
      assert(result.ok, name + " version lookup failed: " + result.status);
      const metadata = await result.json();
      assert.equal(metadata.name, name);
      return metadata.versions;
    }),
  );
  return previousTag(version, tags, registries);
}

export function history(base) {
  if (base) {
    assert.match(base, /^v\d+\.\d+\.\d+$/);
    git("merge-base", "--is-ancestor", "refs/tags/" + base, "HEAD");
  }
  // Git commit messages cannot contain NUL. Keep the body only to detect breaking changes.
  const log = git(
    "log",
    "--no-merges",
    "--no-renames",
    "--format=%x00%H%x00%s%x00%b%x00",
    "--name-only",
    base ? "refs/tags/" + base + "..HEAD" : "HEAD",
    "--",
    ...keys.map((key) => "packages/" + packages[key] + "/"),
  );
  const fields = log.split("\0").slice(1);
  const commits = [];
  for (let i = 0; i < fields.length; i += 4) {
    const [sha, subject, body, paths] = fields.slice(i, i + 4);
    commits.push({ sha, subject, body, paths: paths.trim().split("\n") });
  }
  return commits;
}

function packageFor(path) {
  const [, folder, ...rest] = path.split("/");
  if (!path.startsWith("packages/")) return;
  const file = rest.join("/");
  if (!/^(src\/|package\.json$|build\.mjs$|vite\.config\.ts$|vite\/)/.test(file)) return;
  if (/(^|\/)(__tests__|__fixtures__|__mocks__)\/|\.(test|spec|stories)\.|\.mdx?$/i.test(file))
    return;
  return keys.find((key) => packages[key] === folder);
}

function entry({ subject, body, paths, sha }) {
  const affected = new Set(paths.map(packageFor).filter(Boolean));
  if (!affected.size) return;
  const match = /^(\w+)(?:\([^)]+\))?(!)?:\s+(.+)$/i.exec(subject);
  const type = match?.[1].toLowerCase();
  const breaking = match?.[2] || /^BREAKING[ -]CHANGE:/m.test(body);
  if (!breaking && /^(ci|chore|docs|test|style|build)$/.test(type)) return;
  const section = breaking ? "breaking" : ["feat", "fix", "perf"].includes(type) ? type : "other";
  const group = keys
    .filter((key) => affected.has(key))
    .map((key) => labels[key])
    .join(" · ");
  const title = (match?.[3] ?? subject)
    .replaceAll("@", "＠")
    .replace(/[\\`*_{}[\]()<>!#@|~]/g, "\\$&");
  return {
    section,
    group,
    line: "- " + title + " ([" + sha.slice(0, 7) + "](" + repo + "/commit/" + sha + "))",
  };
}

export function overview(version) {
  parts(version);
  const file = new URL("./overviews/" + version + ".md", import.meta.url);
  const text = existsSync(file) ? readFileSync(file, "utf8").trim() : "";
  const heading = /^#[ \t]+(.+)/.exec(text);
  return {
    title: heading?.[1].trim() || "Qubix v" + version,
    body: heading ? text.slice(heading[0].length).trimStart() : text,
  };
}

export function render(version, base, commits, ref = "v" + version) {
  parts(version);
  const items = commits.map(entry).filter(Boolean);
  const blocks = [];
  const { body } = overview(version);
  if (body) blocks.push(body, "---");
  for (const [section, heading] of Object.entries(sections)) {
    const groups = new Map();
    for (const item of items.filter((item) => item.section === section)) {
      if (!groups.has(item.group)) groups.set(item.group, []);
      groups.get(item.group).push(item.line);
    }
    if (!groups.size) continue;
    blocks.push("## " + heading);
    for (const [name, lines] of groups) blocks.push("### " + name + "\n\n" + lines.join("\n"));
  }
  if (!items.length) blocks.push("No package changes to highlight in this release.");
  blocks.push(
    "## 📦 Packages\n\n" +
      keys
        .filter((key) => version !== "1.1.0" || key !== "svelte")
        .map(
          (key) =>
            "[" +
            labels[key] +
            " " +
            version +
            "](https://www.npmjs.com/package/" +
            nameOf(key) +
            "/v/" +
            version +
            ")",
        )
        .join(" · "),
  );
  if (base) blocks.push("[Full changelog](" + repo + "/compare/" + base + "..." + ref + ")");
  const notes = blocks.join("\n\n") + "\n";
  assert(Buffer.byteLength(notes) < 120000, "Release notes too long for GitHub");
  return notes;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const version = process.argv[2];
  parts(version);
  if (process.argv[3] === "--title") {
    console.log(overview(version).title);
  } else {
    const base = process.argv[3] ?? (await baseline(version));
    const ref =
      process.env.GITHUB_EVENT_NAME === "push" ? "v" + version : git("rev-parse", "HEAD").trim();
    process.stdout.write(render(version, base, history(base), ref));
  }
}
