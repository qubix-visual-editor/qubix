# `@qubix-editor/brand` (internal)

Monorepo-only brand assets. **Not published** to npm (`private: true`, ignored in changesets).

| Export | Use |
|--------|-----|
| `QubixLogo` | React Frame Q mark (`currentColor`) |
| `./logo.svg` | Indigo favicon / VitePress logo |
| `./og.svg` | Social card source |

Refresh app copies:

```bash
yarn workspace @qubix-editor/brand sync-assets
```
