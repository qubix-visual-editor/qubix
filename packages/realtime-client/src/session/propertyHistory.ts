import * as Y from "yjs";
import { t } from "@qubix-editor/locale";
import type { Api } from "../types";

type Step = Y.UndoManager["undoStack"][number];
type Revision = { stale: boolean };

// Yjs may remove a winning map entry even when it cannot restore its
// predecessor. Track remote writes, including losing writes with no visible
// value change. Local undo/redo on the same key must not invalidate prior steps.
export class PropertyHistory extends Y.UndoManager {
  private revisions = new WeakMap<Y.Map<unknown>, Map<string, Revision>>();

  private steps = new WeakMap<Step, Set<Revision>>();

  private readonly notify: Api["notify"];

  constructor(
    scope: ConstructorParameters<typeof Y.UndoManager>[0],
    options: ConstructorParameters<typeof Y.UndoManager>[1],
    notify: Api["notify"],
  ) {
    super(scope, options);
    this.notify = notify;
    this.on("stack-item-added", this.record);
    this.on("stack-item-updated", this.record);
    this.doc.on("afterTransaction", this.invalidate);
  }

  private record = ({
    stackItem,
    changedParentTypes,
  }: {
    stackItem: Step;
    changedParentTypes: Y.Transaction["changedParentTypes"];
  }) => {
    const tracked = this.steps.get(stackItem) ?? new Set<Revision>();

    for (const [map, events] of changedParentTypes) {
      if (!(map instanceof Y.Map)) {
        continue;
      }

      for (const event of events) {
        if (!(event instanceof Y.YMapEvent) || event.target !== map) {
          continue;
        }

        const keys = this.revisions.get(map) ?? new Map<string, Revision>();

        this.revisions.set(map, keys);

        for (const key of event.keysChanged) {
          const revision = keys.get(key) ?? { stale: false };

          keys.set(key, revision);
          tracked.add(revision);
        }
      }
    }

    if (tracked.size) {
      this.steps.set(stackItem, tracked);
    }
  };

  private invalidate = (transaction: Y.Transaction) => {
    if (transaction.local) {
      return;
    }

    for (const [map, changed] of transaction.changed) {
      if (!(map instanceof Y.Map)) {
        continue;
      }

      const keys = this.revisions.get(map);

      if (!keys) {
        continue;
      }

      for (const key of changed) {
        if (key === null) {
          continue;
        }

        const revision = keys.get(key);

        if (revision) {
          revision.stale = true;
          keys.delete(key);
          this.stopCapturing();
        }
      }
    }
  };

  private skipConflict(stack: Step[], direction: "undo" | "redo") {
    const step = stack.at(-1);

    const revisions = step && this.steps.get(step);

    if (!revisions || !Array.from(revisions).some((revision) => revision.stale)) {
      return false;
    }

    // Consume only this group. Yjs otherwise keeps popping until it finds
    // an effective change, which can undo an unrelated earlier action.
    stack.pop();
    this.stopCapturing();
    this.notify(
      t(direction === "undo" ? "collaboration.undoConflict" : "collaboration.redoConflict"),
    );

    return true;
  }

  override undo() {
    return this.skipConflict(this.undoStack, "undo") ? null : super.undo();
  }

  override redo() {
    return this.skipConflict(this.redoStack, "redo") ? null : super.redo();
  }

  override destroy() {
    this.doc.off("afterTransaction", this.invalidate);
    super.destroy();
  }
}
