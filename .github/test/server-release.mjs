import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pack } from "../scripts/server-release.mjs";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "kit-test-"));

  t.after(() => rmSync(root, { recursive: true, force: true }));

  const source = join(root, "source");

  cpSync("apps/self-hosted", source, {
    recursive: true,
    filter: (path) => !path.endsWith("/.env"),
  });

  return { source, build: (version = "1.2.3") => pack(source, version, join(root, "out")) };
}

test("archive is deterministic, pins the version and excludes local files", (t) => {
  const { source, build } = fixture(t);

  writeFileSync(join(source, ".env"), "QUBIX_LICENSE_KEY=private");

  const { archive, checksum } = build();
  const data = readFileSync(archive);

  assert.deepEqual(readFileSync(build().archive), data);

  const list = execFileSync("unzip", ["-Z1", archive], { encoding: "utf8" }).trim().split("\n");

  assert.deepEqual(list, [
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
  ]);
  assert.match(
    execFileSync("unzip", ["-p", archive, ".env.example"], { encoding: "utf8" }),
    /^QUBIX_VERSION=1\.2\.3\n/,
  );
  assert.match(readFileSync(checksum, "utf8"), /^[a-f0-9]{64}  qubix-server-1\.2\.3\.zip\n$/);
});

test("rejects populated credentials", (t) => {
  const { source, build } = fixture(t);
  const file = join(source, ".env.example");

  writeFileSync(
    file,
    readFileSync(file, "utf8").replace("QUBIX_LICENSE_KEY=", "QUBIX_LICENSE_KEY=private"),
  );
  assert.throws(() => build(), /Nonempty credential/);
});

test("rejects symlinks", (t) => {
  const { source, build } = fixture(t);
  const file = join(source, "Caddyfile");

  unlinkSync(file);
  symlinkSync("README.md", file);
  assert.throws(() => build(), /unsafe file/);
});

test("rejects unsafe versions before writing any file", (t) => {
  const { build } = fixture(t);

  assert.throws(() => build("../invalid"), /Invalid version/);
});
