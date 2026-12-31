import { titleChangedSlots } from "../../../lib/normalizeSlotChildLayerTitles";

import type { ValidateConfigFn } from "../../../catalog/validate";
import type { PageConfig } from "../../../validation";

const HISTORY_LIMIT = 50;

export type HistorySnapshot = {
  canUndo: boolean;
  canRedo: boolean;
  revision: number;
};

export type HistoryHost = {
  pageConfig: PageConfig;
  validateConfig: ValidateConfigFn;
  onChange: (config: PageConfig) => void;
  slotTitles?: ReadonlyMap<string, string>;
};

type HistoryStacks = {
  past: PageConfig[];
  future: PageConfig[];
};

function validationNotice(result: ReturnType<HistoryHost["validateConfig"]>) {
  if (result.success) {
    return "";
  }

  const issue = result.error.issues[0];

  return issue ? `${issue.path.join(".")}: ${issue.message}` : "Invalid page configuration";
}

export function createHistoryStore(
  readHost: () => HistoryHost,
  setNotice: (message: string) => void,
) {
  let shared: import("../../collaboration").CollaborationBinding | undefined;

  const stacks: HistoryStacks = { past: [], future: [] };
  const listeners = new Set<() => void>();

  let group: string | symbol | undefined;
  let revision = 0;
  let snapshot: HistorySnapshot = { canUndo: false, canRedo: false, revision: 0 };

  const publish = () => {
    const next: HistorySnapshot = {
      canUndo: shared?.canUndo() ?? stacks.past.length > 0,
      canRedo: shared?.canRedo() ?? stacks.future.length > 0,
      revision,
    };

    snapshot = next;
    listeners.forEach((listener) => listener());
  };

  const finish = () => {
    group = undefined;
    shared?.finish();
  };

  function validate(config: PageConfig, host: HistoryHost) {
    const result = host.validateConfig({ ...config, modals: config.modals ?? {} });

    if (!result.success) {
      setNotice(validationNotice(result));

      return;
    }

    return { ...config, ...result.data };
  }

  const commit = (config: PageConfig, operationId?: string | symbol) => {
    const host = readHost();
    const { pageConfig, onChange } = host;

    if (config === pageConfig) {
      return false;
    }

    const candidate = host.slotTitles
      ? titleChangedSlots(pageConfig, config, host.slotTitles)
      : config;
    const next = validate(candidate, host);

    if (!next) return false;

    const grouped = operationId != null && group === operationId;

    if (shared && !shared.commit(pageConfig, next, grouped)) return false;

    if (!shared && !grouped) {
      stacks.past = [...stacks.past, pageConfig].slice(-HISTORY_LIMIT);
      stacks.future = [];
    }

    group = operationId;
    setNotice("");
    onChange(next);
    publish();

    return true;
  };

  const travel = (direction: "past" | "future") => {
    if (shared) {
      finish();

      if (direction === "past") shared.undo();
      else shared.redo();

      publish();

      return true;
    }

    const host = readHost();
    const { pageConfig, onChange } = host;
    const restored = stacks[direction].at(-1);

    if (!restored) return false;

    const next = validate(restored, host);

    if (!next) return false;

    finish();
    revision += 1;
    setNotice("");
    onChange(next);

    if (direction === "past") {
      stacks.past = stacks.past.slice(0, -1);
      stacks.future = [...stacks.future, pageConfig];
    } else {
      stacks.future = stacks.future.slice(0, -1);
      stacks.past = [...stacks.past, pageConfig];
    }

    publish();

    return true;
  };

  return {
    attach(binding: NonNullable<typeof shared>) {
      shared = binding;
      group = undefined;
      stacks.past = [];
      stacks.future = [];
      publish();

      return () => {
        if (shared === binding) {
          shared = undefined;
          group = undefined;
          publish();
        }
      };
    },
    richText: (id: string) => shared?.richText(id),
    isShared: () => !!shared,
    applyRemote(config: PageConfig) {
      const host = readHost();
      const next = validate(config, host);

      if (!shared || !next) return false;

      host.onChange(next);
      publish();

      return true;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot() {
      return snapshot;
    },
    dispose() {
      listeners.clear();
      stacks.past = [];
      stacks.future = [];
      finish();
    },
    clearHistory() {
      shared?.clear();
      finish();
      stacks.past = [];
      stacks.future = [];
      revision++;
      publish();
    },
    commit,
    undo: () => travel("past"),
    redo: () => travel("future"),
    finish,
  };
}
