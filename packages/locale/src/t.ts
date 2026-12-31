import { en, type MessageKey } from "./en.js";
import { getLocale, getMessages, registerLocale } from "./registry.js";
import type { MessageParams } from "./types.js";

registerLocale("en", en);

function interpolate(template: string, params?: MessageParams): string {
  if (!params) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];

    return value === undefined ? match : String(value);
  });
}

export function t(key: MessageKey, params?: MessageParams): string {
  const locale = getLocale();
  const messages = getMessages(locale);
  const fallback = getMessages("en");
  const template = messages?.[key] ?? fallback?.[key] ?? key;

  return interpolate(template, params);
}

export type { MessageKey };
