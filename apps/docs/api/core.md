# @qubix-editor/editor/core

Use `createEditorCore` in Node.js or client code. It requires no DOM, React or CSS. Pass the data portion of your catalog. A React catalog also works when already available in the browser.

```ts
import { createEditorCore } from "@qubix-editor/editor/core";
import * as z from "zod/mini";

const catalog = [{
  type: "hero",
  schema: z.object({ title: z.string() }),
  defaultProps: { title: "Welcome" },
}];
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
| `batch(run)` | Stage synchronous block and modal commands. Validate once and publish one undo step. |
| `insert(type, props?, { after?, modalId? }?)` | Returns the validated block. Omit the position to append to the page. |
| `update(id, props, operationId?)` | Merges props. Consecutive changes with the same operation ID share one undo step. |
| `patch(id, changes, operationId?)` | Changes props, layout, layerTitle, attrs or a container's children. |
| `duplicate(id)`, `remove(id)`, `move(id, -1 or 1)` | Clone a subtree, delete it or move it among siblings. Duplicate returns the copy. |
| `createModal(title?)`, `renameModal(id, title)`, `removeModal(id)` | Create returns the modal ID. |
| `undo()`, `redo()`, `canUndo()`, `canRedo()`, `clearHistory()` | History holds the last 50 steps. |
| `getConfig()`, `setConfig(config)` | Replacing the document clears history. Passing the current object back preserves it. |
| `subscribe(listener)`, `getSnapshot()` | Subscribe returns an unsubscribe function. The snapshot reference stays stable until the next change. Treat snapshots and JSON as immutable. |
| `dispose()` | Release subscriptions and history. |

Keep data-only catalog definitions in a module that imports no React components. Attach component and inspector metadata when building your browser catalog.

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

The React editor creates its own store using the same implementation. It subscribes through `useSyncExternalStore` and receives the controlled document through the provider. Keep selection, active panels and other UI state in React. Opening the editor builds commands from the current session on each render. The inspector, toolbar and shortcuts use these commands. Drag and drop resolves its own position and commits through the same session history.

Use a separate headless instance only when you need an independent editing session. Passing its JSON into a React provider transfers the document without sharing undo history or selection.
