<script setup>
import collaborationVideo from "../../website/src/assets/demos/05-collaboration.mp4";
import voiceChatVideo from "../../website/src/assets/demos/08-voice-chat.mp4";
</script>

# Collaboration

With [`@qubix-editor/realtime-client`](/api/realtime-client), two people can edit the same paragraph at once. Each person sees the other cursor and the text change as they type.

<video class="collaboration-demo" :src="collaborationVideo" controls playsinline muted preload="metadata" aria-label="Two writers editing the same paragraph in Qubix">
  <a :href="collaborationVideo">Watch the collaboration demo</a>
</video>

**Personal** includes one room on the Qubix server with voice chat for up to five people, including the subscriber. Guests do not need their own subscriptions. Email [hello@qubix-editor.dev](mailto:hello@qubix-editor.dev) to request access or ask a question.

Want to run the server yourself? [Set up Docker Compose](/self-hosted/setup), [choose an endpoint](/self-hosted/configuration) and [issue a project token](/self-hosted/admin-api). Free supports two people in one room.

## Connect your editor

After the [quick start](/overview/getting-started), add the [realtime client package](/api/realtime-client#add-the-package) and import its React component.

```tsx
import { Collaboration } from "@qubix-editor/realtime-client";
```

Replace the editor inside `qubix.Page`. The editor supplies `api`. Your app supplies a stable room for the document and the address of the server.

```tsx
<qubix.Editor
  collaboration={(api) => (
    <Collaboration
      api={api}
      room="travel/home"
      endpoint="https://realtime.qubix-editor.dev"
    />
  )}
/>
```

See the [complete React example](/api/realtime-client#react-example), [component props](/api/realtime-client#component-props) and [lazy loading](/api/realtime-client#load-the-client-on-demand).

## Try the sandbox {#enable-collaboration}

The [sandbox](/examples/sandbox) includes the client. To connect it to a hosted server, you need a project token and permission to use your sandbox address (usually `http://localhost:5174`).

1. Add your server address to `apps/sandbox/.env.local`. Here is an example for the hosted Qubix service.

   ```dotenv
   VITE_COLLAB_ENDPOINT=https://realtime.qubix-editor.dev
   ```

2. Start or restart the sandbox from the repository root.

   ```bash
   yarn sandbox
   ```

3. Open `http://localhost:5174/` in two tabs. In each tab, click **Открыть редактор** (Open editor), enter your project token and click **Войти** (Join). Keep the token out of the environment file.

## Check the connection

Double-click the first word of the headline in one tab and replace it. You should see the changes in the other tab without reloading. Both tabs use the same room, `/`. Your app still decides when to save and publish the page.

If the sign-in form is missing, check the server address and restart the sandbox. If you cannot join, check that the project allows your exact origin, including the port. The `?preview` URL opens a read-only page.

## Voice chat

Once you’ve joined the document, select **Voice chat** (headphones) to listen. Your microphone starts off. As teammates talk, a ring highlights each speaker’s avatar and their name appears beside the audio controls.

<video class="collaboration-demo" :src="voiceChatVideo" controls playsinline muted preload="metadata" aria-label="Joining voice chat with five teammates in the Qubix sandbox, seeing who speaks and leaving the call">
  <a :href="voiceChatVideo">Watch the voice chat demo</a>
</video>

[Download the silent demo as a GIF](/voice-chat.gif)

- **Microphone** turns your voice on or off. Allow microphone access in your browser when you first speak.
- **Speaker** silences incoming audio. If your microphone is on, others can still hear you.
- **Red phone** ends your voice connection. You can keep editing and see everyone’s changes. **Leave** exits the shared document too.

If the headphones are missing, check that the editor is online and the server has LiveKit configured with voice chat enabled. The [realtime client](/api/realtime-client#component-props) uses the same room and project token for editing and voice. No extra React props are required.

## Edit the same room through MCP

After both tabs are in the room, click **Copy room link** and paste it into an MCP client. The agent joins as another participant and can change the page while you watch. See [Edit through MCP](/guides/mcp).
