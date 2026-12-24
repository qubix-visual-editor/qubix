import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";

import { field } from "../schema/editorFields";

import { defineQubixNodes } from "./blockCatalog";
import { createEditorFromCatalog } from "./createEditorFromCatalog";

const catalog = defineQubixNodes({
  hero: {
    name: "Hero",
    description: "Hero section",
    component: ((props: { title: string }) => <div>{props.title}</div>) as (
      props: Record<string, unknown>,
    ) => React.ReactNode,
    props: {
      title: field.text({ label: "Title", default: "Default title" }),
    },
  },
});

describe("createEditorFromCatalog", () => {
  it("provides actionable validation errors through EditorHost", async () => {
    const runtime = createEditorFromCatalog({ catalog });

    render(
      runtime.renderEditor({
        persistence: {
          getConfig: async () => ({
            version: "1.0.0",
            blocks: [
              { id: "hero-1", type: "hero", props: { title: 1 as unknown as string }, layout: {} },
            ],
            modals: {},
          }),
          uploadFile: async () => "",
        },
      }),
    );

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toContain("blocks.0.props.title");
    });
  });
});
