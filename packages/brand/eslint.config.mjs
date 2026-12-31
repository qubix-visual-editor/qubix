import { qubixLint } from "../qubix/eslint.shared.mjs";

export default qubixLint(import.meta.url, { react: true, scripts: true });
