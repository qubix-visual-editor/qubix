import { createContext, useContext } from "react";

import type { CreateQubixNodeFromCatalog, QubixNodeCatalogItem } from "../../runtime/blockCatalog";
import type { ValidateConfigFn } from "../../runtime/publicCatalogTypes";
import type { PageConfig, QubixNode } from "../../validation";
import type { QubixEditorProviderProps } from "../types";

export type EmbeddedEnvironment = Omit<
  QubixEditorProviderProps,
  | "pageConfig"
  | "onChange"
  | "children"
  | "catalog"
  | "catalogGroups"
  | "renderModal"
  | "validateConfig"
> & {
  suspendHistory?: boolean;
  pageConfig: PageConfig;
  onChange: (config: PageConfig) => void;
  scope: string;
  mode?: "desktop" | "mobile";
  preview?: "desktop" | "mobile";
  openedModalId: string | null;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  selected?: string;
  selectedIds: string[];
  select: (id?: string) => void;
  selectIds: (ids: string[], active?: string) => void;
  toggleSelect: (id: string) => void;
  setEditing: (editing: boolean) => void;
  setPreview: (mode?: "desktop" | "mobile") => void;
  slotTitles?: ReadonlyMap<string, string>;
  createBlock: CreateQubixNodeFromCatalog;
  resolvedCatalog: QubixNodeCatalogItem[];
  validateConfig: ValidateConfigFn;
  catalogGroups?: QubixEditorProviderProps["catalogGroups"];
  children?: QubixEditorProviderProps["children"];
};

type DocumentState = Pick<
  EmbeddedEnvironment,
  "pageConfig" | "onChange" | "validateConfig" | "persistence" | "suspendHistory"
> & { writable: boolean };
type DisplayState = Pick<
  EmbeddedEnvironment,
  | "scope"
  | "mode"
  | "preview"
  | "setEditing"
  | "setPreview"
  | "providerData"
  | "actions"
  | "className"
>;
type SessionState = Pick<
  EmbeddedEnvironment,
  | "openedModalId"
  | "openModal"
  | "closeModal"
  | "selected"
  | "selectedIds"
  | "select"
  | "selectIds"
  | "toggleSelect"
>;
type CatalogState = Omit<
  EmbeddedEnvironment,
  keyof DocumentState | keyof DisplayState | keyof SessionState | "children"
>;

export const DocumentContext = createContext<DocumentState | null>(null);

export const DisplayContext = createContext<DisplayState | null>(null);

export const SessionContext = createContext<SessionState | null>(null);

export const CatalogContext = createContext<CatalogState | null>(null);

export function useEnvironment(): EmbeddedEnvironment {
  const doc = useContext(DocumentContext);
  const display = useContext(DisplayContext);
  const session = useContext(SessionContext);
  const catalog = useContext(CatalogContext);

  if (!doc || !display || !session || !catalog)
    throw Error("useEditor requires the editor Provider");

  return { ...catalog, ...doc, ...display, ...session };
}

export type { QubixNode };
