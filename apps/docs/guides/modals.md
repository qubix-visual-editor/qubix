# Modals & modal links

Pages can define modal overlays as separate block trees. Links can open modals instead of navigating.

## Modal config

Modals live in the page config alongside root blocks:

```json
{
  "version": "1.0.0",
  "blocks": [],
  "modals": {
    "contact-modal": {
      "title": "Contact us",
      "width": 600,
      "blocks": [
        { "id": "m1", "type": "text", "layout": {}, "props": { "text": "Get in touch" } }
      ]
    }
  }
}
```

| Field | Description |
| --- | --- |
| `blocks` | Block tree rendered inside the modal |
| `width` | Optional width in pixels. Choose 400, 600 (default) or 800. |
| `title` | Optional modal title (used by the default modal host) |

Authors create and delete modals from the Modals tab in the editor panel header, then link to them from button or link fields. Open a modal and click its title in the panel to edit the modal title.

## Modal link format

Link fields target modals with the `modal://` href prefix:

```
modal://contact-modal
```

`parseModalIdFromHref("modal://contact-modal")` returns `"contact-modal"`.

## Automatic handling

`createRendererFromCatalog` and the editor wrap output in `QubixProvider`, which captures clicks on `modal://` and `action://` links automatically when `previewEnabled` is `true` (the default). In the embed editor, a `modal://` click opens the modal even while authoring; Layers then shows that modal’s blocks, and canvas clicks edit those blocks.

Block components only need a normal anchor — no local click handler:

```tsx
<a href={href?.href ?? "#"}>{label}</a>
```

`parseModalIdFromHref("modal://contact-modal")` is available from `@qubix-editor/editor/runtime` when you need the modal id outside click handling.

Authors edit modal content by opening the modal from the Modals tab, a `modal://` link, or Layers, then clicking its blocks. Click the modal title in the panel to change it. Close the modal or choose Page in the Modals tab to return Layers to the page tree.

## Custom modal host

Override modal rendering in the editor or on published pages. Both factories receive the same `RenderModalParams`:

| Param | Description |
| --- | --- |
| `isOpen` | Whether a modal is open |
| `modalId` | Open modal id, or `null` |
| `onClose` | Close the modal |
| `mode` | `"desktop"` or `"mobile"` |
| `blocks` | Visible blocks of the open modal |
| `content` | Rendered modal block tree |
| `modals` | All modal configs from the page |

```tsx
const editor = createEditorFromCatalog({
  catalog,
  renderModal: ({ isOpen, content, onClose }) =>
    isOpen ? (
      <MyModalHost onClose={onClose}>{content}</MyModalHost>
    ) : null,
});
```

```tsx
createRendererFromCatalog({
  catalog,
  renderModal: ({ isOpen, content, onClose }) =>
    isOpen ? (
      <MyModalHost onClose={onClose}>{content}</MyModalHost>
    ) : null,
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
