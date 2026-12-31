import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { instructions } from "./instructions";
import { connect, type Room } from "./session";
import { registerCatalogTools, registerDocumentTools, registerRoomTools } from "./tools";

declare const __QUBIX_MCP_VERSION__: string;

const server = new McpServer({ name: "qubix", version: __QUBIX_MCP_VERSION__ }, { instructions });

let current: Room | undefined;
let joining = false;

async function join(url: string) {
  if (current || joining) {
    throw new Error("Save and leave the current room first");
  }

  joining = true;

  try {
    current = await connect(url, process.env.QUBIX_ENDPOINT ?? "", process.env.QUBIX_TOKEN ?? "");

    if (process.stdin.readableEnded) {
      leave();

      throw new Error("Client disconnected");
    }

    return current;
  } finally {
    joining = false;
  }
}

function leave() {
  current?.close();
  current = undefined;
}

function room() {
  if (!current) {
    throw new Error("Join a room first");
  }

  current.check();

  return current;
}

registerRoomTools(server, join, leave, room);
registerCatalogTools(server, room);
registerDocumentTools(server, room);

server.server.onclose = leave;
process.stdin.once("end", () => void server.close());

await server.connect(new StdioServerTransport());
