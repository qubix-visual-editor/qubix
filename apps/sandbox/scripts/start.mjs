import { spawnSync } from "node:child_process";
import { collaborationConfig } from "./realtime.mjs";

const { local } = collaborationConfig("development", true);
const args = ["run", "dev", "--filter=@qubix-editor/editor", "--filter=sandbox", "--ui=stream"];
if (local) args.push("--filter=realtime-server");
const result = spawnSync("turbo", [...args, ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
