import { existsSync } from "node:fs";

const root = new URL("../../../", import.meta.url);
const client = existsSync(new URL("packages/realtime-client/package.json", root));
const server = existsSync(new URL("apps/realtime-server/package.json", root));

export const realtime = client && server;
export const incomplete = client !== server;
