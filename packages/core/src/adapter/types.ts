import type { RuntimeActionContext } from "@qubix-editor/core/integration";
import type { PageConfig } from "@qubix-editor/core/validation";

export type Device = "desktop" | "mobile";

export type Actions = Record<string, (context: RuntimeActionContext) => void>;

export type Controls = {
  onSave?: (page: PageConfig) => void | Promise<void>;
  onPublish?: (page: PageConfig) => void | Promise<void>;
  uploadFile?: (file: File) => Promise<string>;
  collaboration?: {
    room: string;
    endpoint?: string;
    autoJoinToken?: string;
    autoJoinFailureMessage?: string;
    initialPage?: PageConfig;
  };
  onActiveChange?: (active: boolean) => void;
  placement?: "top-left" | "top-right";
  draggable?: boolean;
};

export type Editing = {
  reveal: (page: PageConfig) => PageConfig;
  clearModalSelection: (page: PageConfig) => void;
};

export type PageInput = {
  config: PageConfig;
  onChange?: (page: PageConfig) => void;
  actions?: Actions;
  providerData?: Record<string, unknown>;
  mode?: Device;
};
