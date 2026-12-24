import { createEvent, createStore } from "effector";

export type EditorTheme = "light" | "dark";

export const EDITOR_THEME_STORAGE_KEY = "qubix-editor-theme";

export const $editorTheme = createStore<EditorTheme>("light");
export const editorThemeChanged = createEvent<EditorTheme>();

export function getInitialEditorTheme(): EditorTheme {
  if (typeof window === "undefined") {
    return "light";
  }

  const stored = localStorage.getItem(EDITOR_THEME_STORAGE_KEY);

  if (stored === "light" || stored === "dark") {
    return stored;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

$editorTheme.on(editorThemeChanged, (_, theme) => {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(EDITOR_THEME_STORAGE_KEY, theme);
  }

  return theme;
});
