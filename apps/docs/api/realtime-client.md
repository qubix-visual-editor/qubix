---
title: "@qubix-editor/realtime-client"
description: Connect a Qubix editor to a shared room with the Collaboration React component. Includes a complete example and lazy loading.
---

# @qubix-editor/realtime-client

Using Vue, Angular or Svelte? [Pass collaboration settings to your editor](/guides/collaboration#connect-your-editor). The Web Component includes the client.

The package exports the React component `Collaboration` and the TypeScript type `CollaborationProps`. It adds a sign-in form, participants, shared edits and remote cursors to an existing Qubix editor. If LiveKit is configured and the administrator has enabled voice, participants can [join voice chat](/guides/collaboration#voice-chat) from the same bar and see who’s speaking.

[Watch the demo and try the sandbox](/guides/collaboration) if you want to test the connection before integrating it.

For your own server, follow the [self-hosted setup guide](/self-hosted/setup).

## Add the package

The client is a private Yarn workspace in the [Qubix repository](https://github.com/qubix-visual-editor/qubix/tree/HEAD/packages/realtime-client). The sandbox already depends on it. For another app in the same repository, add this entry to its `package.json` alongside the [editor dependencies](/installation/packages).

```json
{
  "dependencies": {
    "@qubix-editor/realtime-client": "*"
  }
}
```

From the repository root, install the workspaces and build the client with its dependencies.

```bash
yarn install
yarn turbo run build --filter=@qubix-editor/realtime-client...
```

The client expects React and React DOM 18 or later, `@qubix-editor/editor`, and matching versions of `@tiptap/core` and `@tiptap/pm` (both 3.27.4 in this workspace). Outside the repository, you need access to the client package separately. Installing the editor alone does not include it.

## React example

This page starts with one editable paragraph. The example uses the default endpoint on the same origin. If your server runs elsewhere, pass its HTTPS address as `endpoint`.

<<< @/snippets/CollaborativePage.tsx

Open the editor in two tabs. Enter the project token and select **Join** in each tab. Edit the paragraph in one tab and watch it update in the other. The client remembers a successful token in local storage when available. You still need to select **Join** each time.

For a real page, load its saved JSON and use its stable document ID as the room. Keep [save and publish callbacks](/guides/editor-runtime#persistence) on `qubix.Editor`. The example keeps edits in memory.

## Component props

| Prop | Type | What to pass |
| --- | --- | --- |
| `api` | `CollaborationProps["api"]` | Forward the argument from the editor's `collaboration` callback unchanged. |
| `room` | `string` | A stable ID shared by everyone editing this document. Use different IDs for different pages. |
| `endpoint` | `string` (optional) | The server origin or API path. Defaults to `/realtime` on the current site. |

A bare origin such as `https://realtime.qubix-editor.dev` becomes `https://realtime.qubix-editor.dev/realtime`. A path such as `/editor/sync` is used as supplied. The endpoint must support HTTP and WebSocket connections.

The project token belongs in the sign-in form. Keep it out of JSX and client environment variables. The server must allow the exact origin of your app, including the port. Room names identify documents within a project and do not grant access.

## Load the client on demand

The [sandbox](/examples/sandbox#try-collaboration) only loads the client when an endpoint is configured and the editor opens. To use the same pattern in Vite, replace the static client import with this module-level code.

```tsx
import { lazy, Suspense } from "react";
import type { QubixEditorProps } from "@qubix-editor/editor/runtime";

const endpoint = import.meta.env.VITE_COLLAB_ENDPOINT;
const LazyCollaboration = lazy(async () => {
  const { Collaboration } = await import("@qubix-editor/realtime-client");
  return { default: Collaboration };
});

const collaboration: QubixEditorProps["collaboration"] = endpoint
  ? (api) => (
      <Suspense fallback={null}>
        <LazyCollaboration api={api} room="travel/home" endpoint={endpoint} />
      </Suspense>
    )
  : undefined;
```

Then replace the editor inside `qubix.Page` with the following line.

```tsx
<qubix.Editor collaboration={collaboration} />
```

With this guard, leaving the variable empty disables collaboration. Set it to `/realtime` to enable the same-origin server.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| No sign-in form | Open the editor and check that `GET <endpoint>/health` returns `{ "ok": true }`. The client hides the form until the check succeeds. |
| Access denied | Check the project token and the site's allowed origin. |
| Both editors connect but edits differ | Check that both use the same project, room and compatible block catalogs. |
| The session changed | Select **Download JSON** to keep a local copy before choosing **Load room**. |
