# Qubix Documentation

VitePress site for the `@qubix-editor/editor` SDK.

## Development

From the monorepo root:

```bash
yarn docs
```

Or from this directory:

```bash
yarn dev
```

## Build

```bash
yarn workspace docs build
```

Static output is written to `.vitepress/dist`. Deploy that directory to GitHub Pages, Cloudflare Pages, or any static host.

If hosting under a subpath (e.g. `qubix-editor.dev/docs`), set `base: '/docs/'` in `.vitepress/config.ts`.
