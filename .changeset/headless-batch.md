---
"@qubix-editor/editor": minor
---

Add `editor.batch(run)` to the headless core. Synchronous block and modal edits share one validation, one notification and one undo step. Failed batches preserve the original document and history.
