# Page variables

Use <code v-pre>{{var}}</code> to reuse a value across blocks and modals. For example, if a heading and a booking modal both mention the same city, you can change the city in one place.

## In the editor

1. Open **Variables** and click **Add variable**.
2. Enter `city` as the name and `Oslo` as the value, then click **Apply**.
3. Type <code v-pre>Welcome to {{city}}!</code> in a text block and <code v-pre>Book a tour in {{city}}</code> in the modal.

The rendered page shows **Welcome to Oslo!** and **Book a tour in Oslo**. Renaming `city` in the panel updates both references. Deleting it leaves the references in place. The panel lists undefined names and counts their occurrences so you can restore a missing value or edit the affected text.

## In page JSON

The editor stores names and string values in the optional `vars` field of the [page config](/guides/page-config). The saved block props keep the original references.

```json
{
  "version": "1.0.0",
  "vars": { "city": "Oslo" },
  "blocks": [
    {
      "id": "welcome",
      "type": "richText",
      "layout": {},
      "props": { "content": "<p>Welcome to {{city}}!</p>" }
    }
  ],
  "modals": {}
}
```

Names are case-sensitive and can contain Unicode letters, combining marks, decimal digits, underscores, dots and hyphens. Spaces around the name are optional. Both <code v-pre>{{city}}</code> and <code v-pre>{{ city }}</code> work. A dot is part of the name, so <code v-pre>{{event.city}}</code> reads the single key `"event.city"`.

## At render time

[Page runtime](/guides/page-runtime) resolves references in string values inside block `props`, including nested objects, lists, responsive tuples, child blocks and modal blocks. Fields outside block props, such as `layout`, `pageSettings` and modal titles, stay unchanged.

- An undefined name leaves the original token visible. An empty string replaces the token with no text.
- The renderer makes one pass. If `city` contains <code v-pre>{{capital}}</code>, the result of <code v-pre>{{city}}</code> is the literal text <code v-pre>{{capital}}</code>.
- In `richText` blocks, the renderer HTML-escapes values inserted into `props.content`. For example, `<b>Oslo</b>` appears as text.

To manage variables programmatically, use [Editor core](/api/core). Pass the previous name as `original` when renaming a variable so existing references follow the change.

```ts
core.saveVariable({ name: "city", value: "Oslo" });
core.saveVariable({ original: "city", name: "event.city", value: "Oslo" });
```
