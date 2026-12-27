import type { launcherMessages } from "./launcher";

export const ruLauncherMessages = {
  "embedded.retry": "Повторить загрузку редактора",
  "embedded.edit": "Редактировать страницу",
  "embedded.openEditor": "Открыть редактор",
  "embedded.loading": "Загрузка…",
} satisfies Record<keyof typeof launcherMessages, string>;
