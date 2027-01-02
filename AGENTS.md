# Qubix Monorepo Rules

## Structure

- `packages/core` — framework-agnostic engine, schema, validation.
- `packages/react`, `packages/vue`, `packages/angular`, `packages/svelte` — thin framework adapters & native basic blocks.
- Shared editor UI is a single Web Component (do not duplicate editor UI in framework packages).

## Workflow & Token Saving

1. Always delegate codebase exploration, file searching, and reading reference implementations to the `explorer` subagent.
2. Delegate repetitive adapter/block boilerplate and tests to the `worker` subagent.
3. Never run full monorepo builds (`pnpm build` at root) unless explicitly asked; typecheck only the target package (e.g., `pnpm --filter @qubix-editor/svelte check`).
4. Keep responses concise. Do not rewrite entire files if a small targeted edit suffices.
