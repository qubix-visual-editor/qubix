# Qubix npm releases

[The release workflow](../../.github/workflows/npm-release.yml) handles
`@qubix-editor/{locale,editor,core,overlay,react,vue,angular,svelte,cli,mcp}`. It is independent of the website and
server workflows. Keep `NPM_PUBLISH_ENABLED` unset or false for verification.

## Verify without publishing

Run **Actions → npm release → Run workflow** on main. Supply a stable version
such as `1.2.3`. Manual runs never publish, even with publishing enabled.
Inspect the ten tarballs and manifest in the checked-npm artifact. The
workflow tests clean installations, CLI help and MCP initialization without
a collaboration server. The separate `yarn test:integration` suite needs the
private server submodule. See [MCP tests](../../packages/mcp/README.md).

Run `node --test scripts/npm-release/*.test.mjs` locally for offline
policy checks. Version stamping modifies working manifests, so keep it in CI
or a disposable checkout. A release must satisfy the CLI editor peer range.

## Published versions on main

After npm confirms all ten archives, the sync-versions job commits the package
versions and internal dependency pins to main. It requires contents write
access. If the push fails, rerun only the failed job after resolving the
branch conflict or permission issue. It skips unchanged manifests and refuses
to downgrade a newer release. Manual verification never writes to main.

## Automatic GitHub release notes

After all ten packages are verified on npm, a separate job creates a GitHub
Release for the existing tag. Manual runs and checks-only tags show a preview
in the Actions summary. The checked artifact includes the same `notes.md`.
A retry preserves existing release notes, including manual edits.

The baseline is the highest earlier stable tag reachable from the release
commit with all packages for that tag present on npm. For 1.0.x only editor, locale, CLI and MCP count. A skipped tag or a partial
publication does not hide changes. Without a baseline, the preview covers
the reachable package history.

Add an optional English overview in `scripts/npm-release/overviews/<version>.md` before tagging. Start it with `# Your release title` to override the default `Qubix v<version>`.
The preview and GitHub Release use the same `title.txt` and `notes.md`. The overview body
appears above the generated sections. Run `node scripts/npm-release/notes.mjs 1.1.0 --title`
to preview the title offline.

Use short, user-facing commit subjects. The generator groups `feat`, `fix`
and `perf` separately. A `!` or `BREAKING CHANGE:` footer takes priority.
Other product work goes under Improvements. The changed files determine
the package labels, so shared changes appear once. Only subjects and links
are shown. Website, server, documentation, tests, CI and maintenance work
are excluded from highlights. The comparison link includes every commit.

For example, `feat(editor): Add keyboard navigation to the block picker`
appears under Features → Editor. Preview the next version from the repo root.

```sh
node scripts/npm-release/notes.mjs 1.1.0
```

Pass a second argument such as `v1.0.2` to preview offline from a specific
tag. The preview reads committed files only. It never writes to GitHub or npm.

## Before enabling publication

1. Restrict creation of stable release tags to maintainers and prevent
   updates and deletions. Review the workflow on main.
2. Check ownership and public visibility of all ten npm names. A registry
   404 blocks the whole release. A new name without package settings needs
   a separately authorized first publication before this workflow can resume.
3. Configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
   for each package with the GitHub owner, repository and exact workflow
   filename `npm-release.yml`. Use direct publish permissions. Configure close
   to release, within npm's first-publish window. No npm token is needed.
4. Only when ready, set the GitHub Actions repository variable
   `NPM_PUBLISH_ENABLED` to exactly `true`. A **new** stable `vX.Y.Z` tag
   on a commit reachable from main now authorizes publication after checks.
   Remove the variable to disable future releases. Cancel an in-flight job
   separately if needed.

## Recovery

Publishing is sequential. A failure can leave some packages visible.
Use **Re-run failed jobs** on the original run after resolving the cause.
A full rerun also reuses the same checked archives. Their manifest binds
the version, tag, commit, run ID and original release mode. The workflow
checks every SHA-512 and npm latest before writing, skips exact matches and
stops on conflicts. A checks-only run cannot be promoted by retrying.

If the checked artifact was never saved or expired (30-day retention),
start a fresh manual check. For a partial publication, reconcile the npm
versions first and prepare a new version if the original archives cannot
be recovered. Never move a tag or overwrite published versions.
