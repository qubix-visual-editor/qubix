import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { version } = JSON.parse(readFileSync(path.join(packageDir, "package.json"), "utf8")) as {
  version: string;
};

export function editorBuildDefine() {
  const sha = process.env.GITHUB_SHA?.trim();

  return {
    __QUBIX_VERSION__: JSON.stringify(version),
    __QUBIX_COMMIT__: JSON.stringify(sha ? sha.slice(0, 7) : "local"),
  };
}
