import { createServer } from "../../../apps/realtime-server/src/server";
import { serializeCatalog } from "../../qubix/src/catalog/portable";
import { coreQubixNodesCatalog } from "../../qubix/src/integration/coreBlocks";
import { encodePage } from "../../realtime-client/src/document/codec";
import { codec } from "../src/document";

const origin = "https://site.test";
const query = "?room=a%2Fb";

export const link = origin + "/editor" + query;

export const admin = { authorization: "Bearer example", "content-type": "application/json" };

async function createProject(endpoint: string) {
  const response = await fetch(endpoint + "/realtime/admin/projects", {
    method: "POST",
    headers: admin,
    body: JSON.stringify({ origins: [origin] }),
  });

  if (!response.ok) {
    throw new Error("Project setup failed: " + response.status);
  }

  return response.json() as Promise<{ token: string; projectId: string }>;
}

export async function seedRoom(endpoint: string, token: string) {
  const meta = serializeCatalog(coreQubixNodesCatalog as Parameters<typeof serializeCatalog>[0]);
  const snapshot = encodePage({ version: "1", blocks: [], modals: {} }, codec, meta);
  const res = await fetch(endpoint + "/realtime/session" + query, {
    method: "POST",
    headers: {
      origin,
      authorization: "Bearer " + token,
      "content-type": "application/octet-stream",
    },
    body: new Uint8Array(snapshot),
  });

  if (!res.ok) {
    throw new Error("Room setup failed: " + res.status);
  }
}

export async function testProject() {
  const server = createServer({ port: 0, database: ":memory:", adminKey: "example" });

  await server.listen();

  const endpoint = server.httpURL;

  try {
    return { server, endpoint, ...(await createProject(endpoint)) };
  } catch (error) {
    await server.destroy();

    throw error;
  }
}
