import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const qubixPackageDir = path.resolve(__dirname, "../../../packages/qubix");
const editorJsPath = path.resolve(qubixPackageDir, "dist/lib/editor.js");
const editorCssPath = path.resolve(qubixPackageDir, "dist/lib/editor.css");

if (existsSync(editorJsPath) && existsSync(editorCssPath)) {
  process.exit(0);
}

console.log("[website] @qubix-editor/editor dist is missing — building packages/qubix…");

const result = spawnSync("yarn", ["build"], {
  cwd: qubixPackageDir,
  stdio: "inherit",
  shell: true,
});

if (result.status !== 0 || !existsSync(editorJsPath) || !existsSync(editorCssPath)) {
  console.error(
    "[website] Failed to build @qubix-editor/editor. Run `yarn build` in packages/qubix and retry.",
  );
  process.exit(result.status ?? 1);
}
