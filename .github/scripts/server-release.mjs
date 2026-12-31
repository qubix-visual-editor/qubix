import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  chmodSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const files = [
  "README.md",
  "configuration.md",
  "admin-api.md",
  ".env.example",
  "compose.yaml",
  "compose.voice.yaml",
  "compose.caddy.yaml",
  "Caddyfile",
  "nginx.conf.example",
  "livekit.yaml",
];
const image = "ghcr.io/qubix-visual-editor/qubix-server";

function run(command, ...args) {
  return execFileSync(command, args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }).trim();
}

function template(content, version) {
  assert.ok(content.startsWith("QUBIX_VERSION=latest\n"), "Unexpected version template");

  for (const line of content.split("\n")) {
    if (/^MAX_ROOMS_PER_TOKEN=[1-9]\d*$/.test(line)) {
      continue;
    }

    if (/^\s*(?:export\s+)?[A-Z_]*(KEY|SECRET|TOKEN)\s*=/.test(line)) {
      assert.match(line, /^[A-Z_]+=$/, "Nonempty credential");
    }
  }

  return content.replace("QUBIX_VERSION=latest", "QUBIX_VERSION=" + version);
}

export function pack(source, version, destination) {
  assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/, "Invalid version");

  const stage = mkdtempSync(join(tmpdir(), "qubix-kit-"));
  const archive = join(destination, "qubix-server-" + version + ".zip");
  const checksum = join(destination, "SHA256SUMS");

  try {
    for (const name of files) {
      const input = join(source, name);

      assert.ok(lstatSync(input).isFile(), "Missing or unsafe file: " + name);

      const content = readFileSync(input, "utf8").replaceAll("\r\n", "\n");
      const path = join(stage, name);

      writeFileSync(path, name === ".env.example" ? template(content, version) : content);
      // ZIP timestamps, file modes and order must be stable across retries.
      chmodSync(path, 0o644);
      utimesSync(path, 315532800, 315532800);
    }

    const data = execFileSync("zip", ["-X", "-0", "-q", "-", ...files], {
      cwd: stage,
      env: { PATH: process.env.PATH, TZ: "UTC" },
    });
    const sha = createHash("sha256").update(data).digest("hex");

    mkdirSync(destination, { recursive: true });
    writeFileSync(archive, data);
    writeFileSync(checksum, sha + "  " + basename(archive) + "\n");

    return { archive, checksum };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function verifyIndex(version, revision, digest) {
  assert.match(revision, /^[a-f0-9]{40}$/);
  assert.match(digest, /^sha256:[a-f0-9]{64}$/);

  const report = run("docker", "buildx", "imagetools", "inspect", image + ":" + version);

  assert.equal(report.match(/^Digest:\s+(\S+)$/m)?.[1], digest, "Image digest mismatch");

  const raw = run("docker", "buildx", "imagetools", "inspect", "--raw", image + "@" + digest);
  const { annotations, manifests } = JSON.parse(raw);

  assert.equal(annotations["org.opencontainers.image.version"], version);
  assert.equal(annotations["dev.qubix.kit"], revision);

  const platforms = manifests.map(({ platform }) => platform.os + "/" + platform.architecture);

  assert.deepEqual(platforms.sort(), ["linux/amd64", "linux/arm64"]);
}

function publish(version, { archive, checksum }) {
  const { KIT_SHA: revision, IMAGE_DIGEST: digest, GITHUB_REPOSITORY: repo } = process.env;

  verifyIndex(version, revision, digest);

  const tag = "server-v" + version;
  const notes = process.env.RELEASE_NOTES?.replaceAll("\r\n", "\n").trim();

  assert.ok(notes, "Missing release notes");
  // Include drafts so an interrupted upload can resume without changing a published release.
  const pages = run(
    "gh",
    "api",
    "--paginate",
    "--slurp",
    "repos/" + repo + "/releases?per_page=100",
  );
  const existing = JSON.parse(pages)
    .flat()
    .find((release) => release.tag_name === tag);

  if (run("git", "tag", "--list", tag)) {
    assert.equal(run("git", "rev-list", "-1", tag), revision, "Conflicting server tag");
  }

  if (existing) {
    assert.ok(
      existing.target_commitish === revision && existing.body?.replaceAll("\r\n", "\n").trim() === notes,
      "Release conflict",
    );
  } else {
    run(
      "gh",
      "release",
      "create",
      tag,
      "--draft",
      "--target",
      revision,
      "--title",
      "Qubix Server " + version,
      "--notes=" + notes,
    );
  }

  if (!existing || existing.draft) {
    run("gh", "release", "upload", tag, archive, checksum, "--clobber");
    run("gh", "release", "edit", tag, "--draft=false", "--latest=false");
  }

  const releases = "https://github.com/" + repo + "/releases";

  for (const file of [archive, checksum]) {
    const url = releases + "/download/" + tag + "/" + basename(file);
    const body = execFileSync("curl", ["-fsSL", "--retry", "5", "--retry-all-errors", url]);

    assert.ok(body.equals(readFileSync(file)), "Published file mismatch");
  }

  console.log(releases + "/tag/" + tag);
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const version = process.env.RELEASE_VERSION;
  const kit = pack("apps/self-hosted", version, "out");

  if (process.argv[2] === "--publish") {
    publish(version, kit);
  }
}
