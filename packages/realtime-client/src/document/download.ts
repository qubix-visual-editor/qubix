import type { Api } from "../types";

export function download(api: Api) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(api.getConfig(), null, 2)], { type: "application/json" }),
  );

  const link = document.createElement("a");

  link.href = url;
  link.download = "qubix-local.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
