import { describe, expect, it } from "vitest";

import { pageConfigSchema } from "../validation";

import { missingPageVariables, renameVariable, resolveVariables } from "./variables";

const plain = { id: "plain", type: "hero", layout: {}, props: { title: "plain" } };
const page = {
  version: "1",
  vars: { "имя.2-х": "Qubix", company_name: "{{other}}", empty: "", markup: '<img src="bad">&' },
  blocks: [
    plain,
    {
      ...plain,
      id: "box",
      children: [
        {
          ...plain,
          id: "child",
          props: {
            items: [
              { label: "{{ имя.2-х }} {{company_name}}/{{empty}} {{ bad name }} {{missing}}" },
            ],
            count: 4,
          },
        },
      ],
    },
    { ...plain, id: "rich", type: "richText", props: { content: "<p>{{markup}}</p>" } },
  ],
  modals: {
    promo: {
      blocks: [
        { ...plain, id: "modal", props: { href: "https://{{имя.2-х}}/{{missing}}/{{missing}}" } },
      ],
    },
  },
};

describe("page variables", () => {
  it("keeps unchanged branches and resolves nested strings only once", () => {
    const result = resolveVariables(page);

    expect(result.blocks[0]).toBe(plain);
    expect(result.blocks[1]).toMatchObject({
      children: [
        { props: { items: [{ label: "Qubix {{other}}/ {{ bad name }} {{missing}}" }], count: 4 } },
      ],
    });
    expect(result.blocks[2]?.props).toEqual({
      content: "<p>&lt;img src=&quot;bad&quot;&gt;&amp;</p>",
    });
    expect(result.modals.promo.blocks[0]?.props.href).toBe("https://Qubix/{{missing}}/{{missing}}");
    expect(missingPageVariables(page)).toEqual(new Map([["missing", 3]]));

    const legacy = { ...page, vars: undefined };

    expect(resolveVariables(legacy)).toBe(legacy);
  });

  it("renames only complete tokens in page and modal props", () => {
    const result = renameVariable(page, "имя.2-х", "name");

    expect(result.vars).toMatchObject({ name: "Qubix" });
    expect(result.blocks[1]).toMatchObject({
      children: [{ props: { items: [{ label: expect.stringContaining("{{ name }}") }] } }],
    });
    expect(result.modals.promo?.blocks[0]?.props.href).toBe(
      "https://{{name}}/{{missing}}/{{missing}}",
    );
    expect(page.modals.promo.blocks[0]?.props.href).toContain("{{имя.2-х}}");
    expect(renameVariable(page, "имя.2-х", "empty")).toBe(page);
  });

  it("validates the dictionary and treats inherited names as missing", () => {
    expect(pageConfigSchema.safeParse(page).success).toBe(true);

    const vars = { ["__proto__"]: "text" };

    expect(pageConfigSchema.parse({ ...page, vars }).vars).toEqual(vars);

    for (const vars of [{ x: 1 }, { "a b": "x" }, { "": "value" }]) {
      expect(pageConfigSchema.safeParse({ ...page, vars }).success).toBe(false);
    }

    const input = {
      ...page,
      blocks: [{ ...plain, props: { title: "{{constructor}} {{toString}}" } }],
    };

    expect(resolveVariables(input).blocks).toBe(input.blocks);
  });
});
