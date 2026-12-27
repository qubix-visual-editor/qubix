# Qubix

![Qubix — Visual editor SDK for React](./apps/website/public/og.png)

**Visual editor SDK for React.** Embed a drag-and-drop page editor in your app with typed block catalogs, validated JSON config, and a headless production runtime.

- **Website** — [qubix-editor.dev](https://qubix-editor.dev)
- **Docs** — [docs.qubix-editor.dev](https://docs.qubix-editor.dev)
- **npm** — [`@qubix-editor/editor`](https://www.npmjs.com/package/@qubix-editor/editor)

## Quick start

```bash
npm install @qubix-editor/editor zod
```

```tsx
import { createQubix } from "@qubix-editor/editor/runtime";

const qubix = createQubix({ catalogGroups, renderModal });

function PublishedPage() {
  const { page } = usePage("home");
  return <qubix.Page config={page} />;
}

function HomePage({ canEdit }: { canEdit: boolean }) {
  const { page, update, save, publish, uploadFile } = usePage("home");
  return (
    <qubix.Page config={page} onChange={update}>
      {canEdit && (
        <qubix.Editor onSave={save} onPublish={publish} uploadFile={uploadFile} />
      )}
    </qubix.Page>
  );
}
```

Your application supplies `usePage`, the catalog and any modal renderer. Keep the factory outside React components. The host checks permissions and stores validated JSON. Opening the editor loads its code and styles on demand.

Use [Editor Core](./apps/docs/api/core.md) for commands in Node.js. The [React guide](./apps/docs/guides/editor-runtime.md) shows multiple independent editors and lazy options.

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
yarn install --frozen-lockfile
yarn website   # website + editor
yarn sandbox   # sandbox + editor
yarn docs      # documentation
yarn build     # build all packages
```

Use Node.js 22.13+ and Yarn Classic. A regular clone runs the sandbox without Realtime.

### Optional Realtime development

With GitHub SSH access to both private repositories, run these commands from the root:

```bash
git submodule update --init --recursive
yarn install --frozen-lockfile
yarn sandbox
```

With both submodules present, the sandbox starts `apps/realtime-server` and loads
`packages/realtime-client` for the configured room. With only one, it warns and runs
standalone. Restart after changing submodules. See [local setup](apps/docs/examples/sandbox.md#try-collaboration).

To edit a submodule, create a branch inside it first. Push the private commit before
committing its updated pointer in Qubix. Update the shared lockfile with both modules
checked out. Use `yarn install --frozen-lockfile` for public builds.

## License

[Elastic License 2.0 (ELv2)](./LICENSE)

ELv2 prohibits offering Qubix to third parties as a hosted or managed service
that gives users access to a substantial set of its features or functionality.
This restriction also applies to the embeddable editor.
