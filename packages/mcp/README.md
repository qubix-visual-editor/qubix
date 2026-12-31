# @qubix-editor/mcp

Local stdio MCP server for an existing Qubix collaboration room. Requires Node.js 22.13 or later. After installing the package, use `qubix-mcp` as the command with no arguments if it is on your PATH.

For local development, build with `yarn workspace @qubix-editor/mcp build`. Use the absolute path to the built executable in your MCP client.

```json
{
  "mcpServers": {
    "qubix": {
      "command": "node",
      "args": ["/path/to/qubix/packages/mcp/dist/index.js"],
      "env": {
        "QUBIX_ENDPOINT": "https://realtime.example.com",
        "QUBIX_TOKEN": "<project token>"
      }
    }
  }
}
```

Open the editor, join collaboration and copy the room link. Ask your agent to join that link and inspect the available components. On connect, the server sends instructions for reading the catalog, the page config and device tuples. The project token grants access across the project. Keep it out of prompts and links. The server address comes from configuration.

Changes are live. Save in the editor before the last participant leaves. No automatic backup or agent undo is available. If validation fails, use `get_validation_errors` and correct the affected block. A room without a connected browser has only portable validation.

The MCP agent joins the collaboration document only. It does not connect to LiveKit or publish a voice identity.

See the MCP guide in `apps/docs/guides/mcp.md` for operations and recovery.

## Local integration tests

The default checks run without the realtime-server submodule. To typecheck, lint
and run the two integration scenarios, run these commands from the repository root
with Node.js 22.13 or later and access to the server repository.

```sh
git submodule update --init apps/realtime-server
yarn install --frozen-lockfile
yarn test:integration
```

The tests start a local server on an ephemeral port with an in-memory database.
