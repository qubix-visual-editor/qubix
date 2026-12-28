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
- **`endpoint`** defaults to `/realtime` on the current site. A bare server origin gets the same path automatically.

Enter a project token in the editor and select **Join**. The server must allow the app's origin. The client remembers the token in local storage when available. Your app remains responsible for saving and publishing.

When the server reports voice support, select the headphones to join with your microphone off. The microphone button appears once connected. The red hang-up button disconnects voice while keeping the document open. The speaker button silences playback without leaving the call. If access is denied, the session stays muted and the editor shows a notice. A speaking participant gets a highlighted avatar, and a mute icon appears when their microphone is off.

See the [API reference](../../apps/docs/api/realtime-client.md) for `CollaborationProps`, lazy loading and connection issues.

### Voice session lifecycle

- `useVoice` owns the current join attempt. Leaving the room, changing credentials or going offline cancels it. A late response cannot reopen the microphone.
- `voice/session.ts` connects to LiveKit. The browser sends audio over WebRTC to LiveKit. The realtime server authorizes access and associates the voice identity with the editor participant.
- `voice/credentials.ts` checks project access every eight minutes using the previous JWT. LiveKit handles short network interruptions and refreshes its own reconnect token. A final disconnect ends the call.
- `voice/audio.ts` attaches remote tracks, mutes playback and removes audio elements on exit. `voice/peers.ts` maps speaking and microphone state to participants.

While the editor is online, it checks the server's voice flag every 15 seconds.
Disabling voice closes active LiveKit rooms independently of this poll. After the
administrator enables voice again, users can rejoin with the headphones without
reloading the editor. The microphone stays off until explicitly enabled.
