import { spawnSync } from "node:child_process";
import { incomplete, realtime } from "./realtime.mjs";

if (incomplete) {
  console.warn(
    "[sandbox] Incomplete Realtime checkout. Starting standalone. Run git submodule update --init --recursive and yarn install.",
  );
}

const args = ["run", "dev", "--filter=@qubix-editor/editor", "--filter=sandbox", "--ui=stream"];
if (realtime) args.push("--filter=realtime-server");
const result = spawnSync("turbo", [...args, ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
