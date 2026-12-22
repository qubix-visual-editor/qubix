import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const qubixPackageDir = path.resolve(__dirname, "../../../packages/qubix");
const editorJsPath = path.resolve(qubixPackageDir, "dist/lib/editor.js");
const runtimeJsPath = path.resolve(qubixPackageDir, "dist/lib/runtime/index.js");

if (existsSync(editorJsPath) && existsSync(runtimeJsPath)) {
  process.exit(0);
}

console.log("[website] @qubix-editor/editor dist is missing — building packages/qubix…");

const result = spawnSync("yarn", ["build"], {
  cwd: qubixPackageDir,
  stdio: "inherit",
  shell: true,
});

if (result.status !== 0 || !existsSync(editorJsPath) || !existsSync(runtimeJsPath)) {
  console.error(
    "[website] Failed to build @qubix-editor/editor. Run `yarn build` in packages/qubix and retry.",
  );
  process.exit(result.status ?? 1);
}
