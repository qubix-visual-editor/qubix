# Qubix

![Qubix — Visual editor SDK for React](./apps/website/public/og.png)

**Visual editor SDK for React.** Embed a drag-and-drop page editor in your app with typed block catalogs, validated JSON config, and a headless production runtime.

- **Website** — [qubix-editor.dev](https://qubix-editor.dev)
- **Docs** — [docs.qubix-editor.dev](https://docs.qubix-editor.dev)
- **npm** — [`@qubix-editor/editor`](https://www.npmjs.com/package/@qubix-editor/editor)

## Quick start

```bash
npm install @qubix-editor/editor zod effector
```

```tsx
import { createEditorFromCatalog } from "@qubix-editor/editor";
```

See the [getting started guide](https://docs.qubix-editor.dev/overview/getting-started) for a full walkthrough.

## Monorepo

| Path | Description |
| --- | --- |
| `packages/qubix` | `@qubix-editor/editor` — SDK (editor + page runtime) |
| `packages/cli` | `@qubix-editor/cli` — block scaffolding CLI |
| `apps/website` | Marketing site with live editor demo |
| `apps/sandbox` | Minimal editor integration example |
| `apps/docs` | Documentation site |

## Development

```bash
yarn install
yarn website   # website + editor
yarn sandbox   # sandbox + editor
yarn docs      # documentation
yarn build     # build all packages
```

Requires Node.js 18+.

## License

MIT
