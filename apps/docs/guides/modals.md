# Modals & modal links

Pages can define modal overlays as separate block trees. Links can open modals instead of navigating.

## Modal config

Modals live in the page config alongside root blocks:

```json
{
  "version": "1.0.0",
  "blocks": [...],
  "modals": {
    "contact-modal": {
      "title": "Contact us",
      "blocks": [
        { "id": "m1", "type": "text", "props": { "content": "Get in touch" } }
      ]
    }
  }
}
```

| Field | Description |
| --- | --- |
| `blocks` | Block tree rendered inside the modal |
| `title` | Optional modal title (used by the default modal host) |

Authors create modals in the editor and link to them from button or link fields.

## Modal link format

Link fields target modals with the `modal://` href prefix:

```
modal://contact-modal
```

`parseModalIdFromHref("modal://contact-modal")` returns `"contact-modal"`.

## Automatic handling

`createRendererFromCatalog` and the editor wrap output in `QubixProvider`, which captures clicks on `modal://` and `action://` links automatically when `previewEnabled` is `true` (the default).

Block components only need a normal anchor — no local click handler:

```tsx
<a href={href?.href ?? "#"}>{label}</a>
```

`parseModalIdFromHref("modal://contact-modal")` is available from `@qubix-editor/editor/runtime` when you need the modal id outside click handling.

Set `previewEnabled: false` in the editor canvas to disable modal navigation during authoring.

## Custom modal host

Override modal rendering in the editor or on published pages:

```tsx
const { renderEditor } = createEditorFromCatalog({
  catalog,
  renderModal: (params) => <MyModalHost {...params} />,
});
```

```tsx
createRendererFromCatalog({
  catalog,
  renderModal: (params) => <MyModalHost {...params} />,
});
```

## Modal runtime hook

Inside block components on published pages:

```tsx
import { useQubixModalRuntime } from "@qubix-editor/editor/integration";

const modalRuntime = useQubixModalRuntime();
```

## Related

- [Page config JSON](/guides/page-config) — modals in JSON shape
- [Editor runtime](/guides/editor-runtime) — `renderModal` option
- [Page runtime](/guides/page-runtime) — published modal and action handling
- [@qubix-editor/editor/runtime](/api/runtime) — `parseModalIdFromHref`
- [@qubix-editor/editor/integration](/api/integration) — modal runtime hooks
