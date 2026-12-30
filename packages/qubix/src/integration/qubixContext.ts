import { createContext, type ReactNode } from "react";

import { type QubixNode } from "@/validation";

import { type RenderOptions } from "./types";

import type { RuntimeActionContext } from "./modalLinkClick";
import type { QubixDevice } from "./QubixDeviceProvider";

export type QubixActionHandler = (context: RuntimeActionContext) => void;

export type QubixActionsMap = Record<string, QubixActionHandler>;

export type QubixEditorActionConfig = {
  actionNames?: string[];
};

export type QubixRuntimeActionHandlers = {
  actions?: QubixActionsMap;
};

export type QubixContextData = Record<string, unknown> &
  QubixEditorActionConfig &
  QubixRuntimeActionHandlers;

export type RenderQubixNodeFn = (block: QubixNode, options: RenderOptions) => ReactNode;

export type QubixContextValue<TData extends QubixContextData = QubixContextData> = {
  data: TData;
  device?: QubixDevice;
  previewEnabled: boolean;
  openedModalId: string | null;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  selectFrame?: (frameId: string) => void;
  renderQubixNode?: RenderQubixNodeFn;
};

export const QubixContext = createContext<QubixContextValue<QubixContextData> | null>(null);
