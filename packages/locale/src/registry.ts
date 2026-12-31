import type { LocaleCode, Messages } from "./types.js";

const locales = new Map<LocaleCode, Messages>();

let currentLocale: LocaleCode = "en";

export function registerLocale(code: LocaleCode, messages: Messages): void {
  locales.set(code, messages);
}

export function setLocale(code: LocaleCode): void {
  if (!locales.has(code)) {
    throw new Error(
      `Locale "${code}" is not registered. Import it first (e.g. "@qubix-editor/locale/${code}").`,
    );
  }

  currentLocale = code;
}

export function getLocale(): LocaleCode {
  return currentLocale;
}

export function getMessages(code: LocaleCode = currentLocale): Messages | undefined {
  return locales.get(code);
}

/** Test helper — resets registry to the provided state. */
export function __resetLocaleRegistry(options?: {
  locales?: Map<LocaleCode, Messages>;
  current?: LocaleCode;
}): void {
  locales.clear();

  if (options?.locales) {
    for (const [code, messages] of options.locales) {
      locales.set(code, messages);
    }
  }

  currentLocale = options?.current ?? "en";
}
