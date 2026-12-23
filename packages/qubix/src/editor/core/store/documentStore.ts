import { createHistoryStore, type HistoryHost } from "../history/historyStore";

import type { PageConfig } from "../../../validation";

// Both the headless entry and React bindings use this store. Feedback from a
// controlled host must not turn a just-emitted document into a new session.
export function createDocumentStore(initial: HistoryHost, notify: (message: string) => void) {
  let host = initial;
  let current = initial.pageConfig;
  let notice = notify;
  let error = "";

  const history = createHistoryStore(
    () => ({
      ...host,
      pageConfig: current,
      onChange(next) {
        current = next;
        host.onChange(next);
      },
    }),
    (message) => {
      error = message;
      notice(message);
    },
  );

  let snapshot = { ...history.getSnapshot(), config: current };

  function publishSnapshot() {
    snapshot = { ...history.getSnapshot(), config: current };
  }

  history.subscribe(publishSnapshot);

  function replace(config: PageConfig) {
    current = config;
    error = "";
    history.clearHistory();
  }

  function bind(next: HistoryHost, nextNotice: typeof notify) {
    const previous = host.pageConfig;

    host = next;
    notice = nextNotice;

    if (next.pageConfig !== previous && next.pageConfig !== current) {
      replace(next.pageConfig);
    }
  }

  return {
    ...history,
    getSnapshot: () => snapshot,
    getConfig: () => current,
    getError: () => error,
    replace,
    bind,
  };
}
