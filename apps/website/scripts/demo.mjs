import { randomBytes } from "node:crypto";
import { createServer as createVite } from "vite";
import { createServer } from "../../realtime-server/dist/server.js";

// The local demo uses a disposable project. Only its public token reaches Vite.
const adminKey = randomBytes(32).toString("hex");
const realtime = createServer({ port: 0, database: ":memory:", adminKey });
await realtime.listen();

try {
  const host = "127.0.0.1";
  const port = Number(process.env.DEMO_PORT ?? 5175);
  async function issueToken(room) {
    const response = await fetch(realtime.httpURL + "/realtime/admin/projects", {
      method: "POST",
      headers: { authorization: "Bearer " + adminKey, "content-type": "application/json" },
      body: JSON.stringify({
        origins: [`http://${host}:${port}`, `http://localhost:${port}`],
        room,
      }),
    });
    if (!response.ok) throw new Error(`Cannot issue demo token (HTTP ${response.status})`);
    const { token } = await response.json();
    return token;
  }

  process.env.VITE_COLLAB_ENDPOINT = realtime.httpURL;
  process.env.VITE_DEMO_TOKEN = await issueToken("website");
  process.env.VITE_FRAMEWORKS_TOKEN = await issueToken("frameworks");
  const vite = await createVite({ server: { host, port, strictPort: true } });
  await vite.listen();
  vite.printUrls();
  vite.httpServer.once("close", () => void realtime.destroy());
} catch (error) {
  await realtime.destroy();
  throw error;
}
