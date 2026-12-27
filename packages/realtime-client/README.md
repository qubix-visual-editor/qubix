# @qubix-editor/realtime-client

Add shared editing, participant presence and live cursors to a Qubix page.

[React example](../../apps/docs/snippets/CollaborativePage.tsx) · [Watch the demo](https://qubix-editor.dev/#collaboration) · [Try two tabs](../../README.md#try-collaboration-in-two-tabs)

## Set up the workspace

The client ships as a private Yarn workspace. Add `"@qubix-editor/realtime-client": "*"` to your app's dependencies in the Qubix repository. The sandbox already includes it.

From the repository root, install the workspaces and build the client and its dependencies.

```bash
yarn install
yarn turbo run build --filter=@qubix-editor/realtime-client...
```

## Connect an editor

Pass the callback to `qubix.Editor` inside a writable `qubix.Page`.

```tsx
import { Collaboration } from "@qubix-editor/realtime-client";

<qubix.Page config={page} onChange={setPage}>
  <qubix.Editor
    collaboration={(api) => (
      <Collaboration api={api} room={pageId} endpoint="https://realtime.qubix-editor.dev" />
    )}
  />
</qubix.Page>
```

- **`api`** comes from the current editor. Pass it through unchanged.
- **`room`** identifies the document within a project. Use a stable page ID across sessions.
- **`endpoint`** defaults to `/collaboration` on the current site. A bare server origin gets the same path automatically.

Enter a project token in the editor and select **Join**. The server must allow the app's origin. The client remembers the token in local storage when available. Your app remains responsible for saving and publishing.

See the [API reference](../../apps/docs/api/realtime-client.md) for `CollaborationProps`, lazy loading and connection issues.
