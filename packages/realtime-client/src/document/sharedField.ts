import { Extension } from "@tiptap/core";
import { CollaborationCaret } from "@tiptap/extension-collaboration-caret";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import type * as Y from "yjs";
import { Plugin } from "@tiptap/pm/state";
import { Collaboration as TextCollaboration } from "@tiptap/extension-collaboration";
import { yUndoPluginKey, ySyncPluginKey } from "@tiptap/y-tiptap";

// A field owns the sync plugin, the editor session owns the undo manager.
// Tiptap's default undo view destroys its manager when a field unmounts.
const SharedText = TextCollaboration.extend({
  addProseMirrorPlugins() {
    const plugins = this.parent?.() ?? [];

    for (const plugin of plugins) {
      if (plugin.spec.key === yUndoPluginKey) {
        delete plugin.spec.view;
      }
    }

    // A synchronized fragment already contains the author's link marks.
    // Re-running autolink during hydration can change the document on open.
    plugins.push(
      new Plugin({
        filterTransaction(transaction) {
          if (transaction.getMeta(ySyncPluginKey)?.isChangeOrigin) {
            transaction.setMeta("preventAutolink", true);
          }

          return true;
        },
      }),
    );

    return plugins;
  },
});

export function sharedField(
  xml: Y.XmlFragment,
  history: Y.UndoManager,
  provider: HocuspocusProvider,
) {
  return Extension.create({
    name: "qubixSharedField",
    addExtensions() {
      return [
        SharedText.configure({ fragment: xml, yUndoOptions: { undoManager: history } }),
        CollaborationCaret.configure({
          provider,
          user: provider.awareness?.getLocalState()?.user,
          render(user) {
            const caret = document.createElement("span");

            caret.className = "qx-caret";
            caret.style.borderColor = safeColor(user.color);

            const label = document.createElement("span");

            label.textContent = String(user.name).slice(0, 40);
            label.style.backgroundColor = safeColor(user.color);
            caret.append(label);

            return caret;
          },
          selectionRender(user) {
            return {
              class: "qx-selection",
              style: "background-color:" + safeColor(user.color) + "40",
            };
          },
        }),
      ];
    },
  });
}

function safeColor(value: unknown) {
  return typeof value === "string" && /^#[a-f0-9]{6}$/i.test(value) ? value : "#2563eb";
}
