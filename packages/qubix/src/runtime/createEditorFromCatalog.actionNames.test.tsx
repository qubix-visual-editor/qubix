import { render } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";

import { field } from "../schema/editorFields";
import { defineQubixNodes } from "./blockCatalog";

let capturedProviderData: Record<string, unknown> | undefined;

vi.mock("./EditorHost", () => ({
  EditorHost: (props: { providerData?: Record<string, unknown> }) => {
    capturedProviderData = props.providerData;
    return <div data-testid="editor-host" />;
  },
}));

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

describe("createEditorFromCatalog actionNames", () => {
  it("injects top-level actionNames into editor providerData", () => {
    capturedProviderData = undefined;
    const runtime = createEditorFromCatalog({
      catalog,
      actionNames: ["addToCart", "addToWishlist"],
    });

    render(
      runtime.renderEditor({
        persistence: {
          getConfig: async () => null,
          uploadFile: async () => "",
        },
        providerData: {
          products: {},
          actionNames: ["legacyValue"],
        },
      }),
    );

    expect(capturedProviderData).toMatchObject({
      products: {},
      actionNames: ["addToCart", "addToWishlist"],
    });
  });
});
