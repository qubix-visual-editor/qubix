import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const editorCssPath = path.resolve(__dirname, "../../../packages/qubix/dist/lib/editor.css");

if (existsSync(editorCssPath)) {
  process.exit(0);
}

console.log("[sandbox] @qubix-editor/editor/editor.css is missing — building packages/qubix…");

const result = spawnSync("yarn", ["build"], {
  cwd: path.resolve(__dirname, "../../../packages/qubix"),
  stdio: "inherit",
  shell: true,
});

if (result.status !== 0 || !existsSync(editorCssPath)) {
  console.error(
    "[sandbox] Failed to build @qubix-editor/editor. Run `yarn build` in packages/qubix and retry.",
  );
  process.exit(result.status ?? 1);
}
