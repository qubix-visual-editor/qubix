# @qubix-editor/editor/core

Use `createEditorCore` in Node.js or client code. It requires no DOM, React or CSS. Pass a data catalog from [`@qubix-editor/editor/catalog`](/api/catalog). A React catalog also works when already available in the browser.

```ts
import { defineBlock, defineCatalog } from "@qubix-editor/editor/catalog";
import { createEditorCore } from "@qubix-editor/editor/core";
import { field } from "@qubix-editor/editor/schema";

const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    props: { title: field.text({ label: "Title", default: "Welcome" }) },
  }),
]);
const editor = createEditorCore({ catalog, config: { blocks: [] } });
const unsubscribe = editor.subscribe(() => console.log(editor.getSnapshot()));
const hero = editor.insert("hero");
if ("error" in hero) throw new Error(hero.error.message);
editor.update(hero.id, { title: "New title" }, "typing-1");
editor.duplicate(hero.id);
editor.undo();
editor.redo();
const json = editor.getConfig();
unsubscribe();
editor.dispose();
```

Pass `createEditorCore<MyNode>` for a typed block union. The initial document must be valid. Construction throws on invalid input. `validateConfig(input)` returns a safe-parse result. Failed commands return `{ error: { code, message } }` and leave the document unchanged.

| Method | Behavior |
| --- | --- |
| `batch(run)` | Stage synchronous commands and publish the validated document as one undo step. |
| `applyConfig(config, operationId?)` | Apply an entire JSON document as an undoable edit. IDs must be unique across page and modal trees. |
| `insert(type, props?, { after?, modalId? }?)` | Returns the validated block. Omit the position to append to the page. |
| `update(id, props, operationId?)` | Merges props. Consecutive changes with the same operation ID share one undo step. |
| `patch(id, changes, operationId?)` | Changes props, layout, layerTitle, attrs or a container's children. |
| `duplicate(id)`, `remove(id)`, `move(id, -1 or 1)` | Clone a subtree, delete it or move it among siblings. Duplicate returns the copy. |
| `patchMany(ids, patch, operationId?)` | Apply a patch or a function returning a patch per block in one undo step. |
| `duplicateMany(ids)`, `removeMany(ids)`, `moveMany(ids, direction)` | Edit several blocks together. Duplication returns the new IDs. |
| `rename(id, title)`, `toggleVisibility(id, mode?, ids?)` | Set a layer title or toggle desktop/mobile visibility. Pass a selection to apply the active block's new visibility to all selected blocks. |
| `group(ids)`, `ungroup(id)` | Wrap siblings in a catalog `box` and return its ID, or unwrap a box and return child IDs. |
| `paste(block, position?)` | Clone a block with fresh IDs. Returns the new root ID. An `after` anchor that is a container receives the pasted block as a child. |
| `insertTemplate({ kind, blocks }, position?)` | Insert a section at `{ after?, modalId? }` or use `kind: "page"` to replace the page blocks. |
| `drop(item, target)` | Move `{ type: "layer", id, ids }` or insert `{ type: "component", componentType }`. The target specifies `side` (before, after, inside), optional `id` and `modalId`. Returns the active block ID. |
| `saveVariable({ name, value, original? })`, `removeVariable(name)` | Save or delete a variable. Pass its previous name as `original` to update references throughout the document. |
| `createModal(title?)`, `renameModal(id, title, operationId?)`, `removeModal(id)` | Create, rename or remove a modal. Creation returns the modal ID. |
| `undo()`, `redo()`, `canUndo()`, `canRedo()`, `clearHistory()` | History holds the last 50 steps. |
| `getConfig()`, `setConfig(config)` | Replacing the document clears history. Passing the current object back preserves it. |
| `subscribe(listener)`, `getSnapshot()` | Subscribe returns an unsubscribe function. The snapshot reference stays stable until the next change. Treat snapshots and JSON as immutable. |
| `dispose()` | Release subscriptions and history. |

Keep data-only catalog definitions in a module that imports no React components. Attach components with `withCatalogComponents` when building the browser catalog. Core can also accept the low-level item shape `{ type, schema, defaultProps }`.

## Replace or clear children

Use `patch` on a block that already has a `children` field or whose catalog entry declares `editor.slot`. Pass complete nodes to replace the entire list. Omit `children` to keep the current list.

```ts
editor.patch(containerId, { children: nextChildren, layerTitle: "Featured" });
editor.patch(containerId, { children: [] }); // Keep the container and remove its descendants.
editor.undo(); // Restore the featured children.
```

You can reuse IDs from the subtree being replaced. Each incoming ID must be unique within the new subtree and across the remaining page and modal blocks. A conflict or a child edit on a non-container returns `invalid` without changing the document or history. Inside `batch`, each patch checks IDs against the current draft. A conflict cancels the entire batch.

## Atomic edits

```ts
const result = editor.batch(() => {
  editor.update(hero.id, { title: "Winter sale" });
  editor.patch(hero.id, { layerTitle: "Seasonal offer" });
});
if (result !== true) throw new Error(result.error.message);
```

Inside the callback, `getConfig()` reads the draft. Treat it as immutable. Command results are provisional until the batch returns `true`. For example, you can use an inserted block's ID immediately. The snapshot and history stay unchanged until the final document passes validation. A successful batch notifies subscribers once and has its own undo step regardless of individual operation IDs.

A missing target, an invalid command or a failed final validation discards all staged edits, even if the callback ignores the command result. Thrown exceptions discard the draft and propagate. Commands that return `unchanged` are skipped. A batch with no staged edits returns `unchanged`.

Fetch data before calling `batch`. Only synchronous document commands participate. Nested batches, async callbacks, `setConfig`, history changes and `dispose` are unsupported inside the callback. External side effects and work scheduled for later cannot be rolled back.

## Related

- [Server-side automation](/guides/server-automation) — cron, webhooks, AI pages, and bulk edits
- [Architecture](/overview/architecture) — catalog, JSON, and runtimes
- [Page config JSON](/guides/page-config) — document shape

## Document state and React

Each call to `createEditorCore` creates an independent document store and undo history. Subscribe with `editor.subscribe` and read `editor.getSnapshot()` for the current document and history flags. Dispose the instance when the host releases it.

Use [`useEditor().core`](/api/editor#useeditor) to edit the document shown by that hook's `editor`. The UI and your commands share a single history. React handles selection, active panels and pointer events. It subscribes through `useSyncExternalStore` and manages disposal. Return the same object from `onChange` to the provider to preserve undo history. Passing a replacement document starts a fresh history.

Use a separate headless instance only when you need an independent editing session. Passing its JSON into a React provider transfers the document without sharing undo history or selection.
