import { getMessages } from "./registry.js";

export const launcherMessages = {
  "embedded.retry": "Retry loading editor",
  "embedded.edit": "Edit page",
  "embedded.openEditor": "Open editor",
  "embedded.loading": "Loading…",
} as const;

export function launcherText(key: keyof typeof launcherMessages): string {
  return getMessages()?.[key] ?? launcherMessages[key];
}
