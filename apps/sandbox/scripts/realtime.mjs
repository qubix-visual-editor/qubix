import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";

const sandbox = fileURLToPath(new URL("../", import.meta.url));
const server = existsSync(new URL("../../realtime-server/package.json", import.meta.url));

export function collaborationConfig(mode, serve) {
  const env = loadEnv(mode, sandbox, ["VITE_COLLAB_ENDPOINT", "COLLAB_PROXY_TARGET"]);
  const endpoint = env.VITE_COLLAB_ENDPOINT?.trim() || (serve && server ? "/collaboration" : "");
  const local = serve && server && endpoint === "/collaboration";

  return {
    endpoint,
    local,
    target: env.COLLAB_PROXY_TARGET || "http://127.0.0.1:1234",
  };
}
