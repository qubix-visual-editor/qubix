import test from "node:test";
import assert from "node:assert/strict";
import { enabled, identity, nameOf, packages, publishAll, verifyRun } from "./release.mjs";

const env = {
  GITHUB_EVENT_NAME: "push",
  GITHUB_REF: "refs/tags/v1.2.3",
  GITHUB_SHA: "commit",
  GITHUB_RUN_ID: "42",
  CREATED: "true",
  DELETED: "false",
  NPM_PUBLISH_ENABLED: "true",
};
const keys = Object.keys(packages);
const manifest = {
  ...identity(env),
  publish: true,
  archives: Object.fromEntries(keys.map((key) => [key, "sha512-" + key])),
};
function fixture() {
  const data = {};
  const calls = [];
  for (const key of keys)
    data[nameOf(key)] = { name: nameOf(key), versions: {}, "dist-tags": { latest: "1.0.0" } };
  const services = {
    digest(file) {
      return manifest.archives[keys.find((key) => file.endsWith("-" + key + "-1.2.3.tgz"))];
    },
    lookup(name) {
      return data[name];
    },
    send(file) {
      const key = keys.find((key) => file.endsWith("-" + key + "-1.2.3.tgz"));
      calls.push(key);
      const pkg = data[nameOf(key)];
      pkg.versions["1.2.3"] = { dist: { integrity: services.digest(file) } };
      pkg["dist-tags"].latest = "1.2.3";
    },
    wait() {},
  };
  return { services, calls, data };
}

test("only stable new tags", () => {
  for (const ref of [
    "refs/heads/main",
    "refs/tags/v01.2.3",
    "refs/tags/v1.2.3-next",
    "refs/tags/v1.2",
    "refs/tags/v1.2.3+build",
  ])
    assert.throws(() => identity({ ...env, GITHUB_REF: ref }));
  assert.throws(() => identity({ ...env, CREATED: "false" }));
  assert.throws(() => identity({ ...env, DELETED: "true" }));
  assert.equal(identity(env).version, "1.2.3");
});
test("manual runs and disabled releases cannot write, including later retries", async () => {
  for (const flag of [undefined, "false", "true", "1"]) {
    const manual = {
      ...env,
      GITHUB_EVENT_NAME: "workflow_dispatch",
      INPUT_VERSION: "1.2.3",
      NPM_PUBLISH_ENABLED: flag,
    };
    assert.equal(enabled(manual), false);
    await publishAll({ ...manifest, ...identity(manual) }, manual, {});
    if (flag !== "true") await publishAll(manifest, { ...env, NPM_PUBLISH_ENABLED: flag }, {});
  }
  await publishAll({ ...manifest, publish: false }, env, {});
});
test("manifest is bound to the run, tag and commit", () => {
  for (const key of ["GITHUB_RUN_ID", "GITHUB_SHA", "GITHUB_REF"])
    assert.throws(() => verifyRun(manifest, { ...env, [key]: env[key] + "1" }));
});
test("npm receives explicit local tarball paths, never GitHub shorthand", async () => {
  const { services } = fixture();
  const files = [];
  await publishAll(manifest, env, {
    ...services,
    send(file) {
      files.push(file);
      services.send(file);
    },
  });
  assert.deepEqual(
    files,
    keys.map((key) => `./release/qubix-editor-${key}-1.2.3.tgz`),
  );
});
test("resume after editor and skip a completed release", async () => {
  const { services, calls } = fixture();
  await assert.rejects(
    publishAll(manifest, env, {
      ...services,
      send(file) {
        if (calls.length === 2) throw Error("offline");
        services.send(file);
      },
    }),
    /offline/,
  );
  assert.deepEqual(calls, ["locale", "editor"]);
  await publishAll(manifest, env, services);
  await publishAll(manifest, env, services);
  assert.deepEqual(calls, ["locale", "editor", "cli", "mcp"]);
});
test("preflight blocks every upload on registry or archive errors", async () => {
  for (const change of [
    (s, p) => {
      p.versions["1.2.3"] = { dist: { integrity: "other" } };
    },
    (s, p) => {
      p["dist-tags"].latest = "2.0.0";
    },
    (s) => {
      s.lookup = () => {
        throw Error("forbidden");
      };
    },
    (s) => {
      s.digest = () => {
        throw Error("missing");
      };
    },
    (s) => {
      s.digest = () => "modified";
    },
  ]) {
    const { services, calls, data } = fixture();
    change(services, data[nameOf("mcp")]);
    await assert.rejects(publishAll(manifest, env, services));
    assert.deepEqual(calls, []);
  }
});
test("a package visible on the final poll is not uploaded twice", async () => {
  const { services, calls } = fixture();
  let elapsed = 0;
  await publishAll(manifest, env, {
    ...services,
    lookup(name) {
      if (name === nameOf("locale") && elapsed < 120_000) {
        return { name, versions: {}, "dist-tags": { latest: "1.0.0" } };
      }
      return services.lookup(name);
    },
    wait(ms) {
      elapsed += ms;
    },
  });
  assert.equal(elapsed, 120_000);
  assert.deepEqual(calls, keys);
});

test("an unconfirmed upload stops the queue after two minutes", async () => {
  const { services } = fixture();
  let attempts = 0;
  let elapsed = 0;
  await assert.rejects(
    publishAll(manifest, env, {
      ...services,
      send: () => attempts++,
      wait(ms) {
        elapsed += ms;
      },
    }),
    /missing after upload/,
  );
  assert.equal(attempts, 1);
  assert.equal(elapsed, 120_000);
});
