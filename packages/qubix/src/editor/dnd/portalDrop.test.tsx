import { render } from "@testing-library/react";
import { createPortal } from "react-dom";
import { afterEach, expect, it, vi } from "vitest";

import {
  getQubixDropParentProps,
  useQubixDropOwnerProps,
  Box,
  defaultBoxProps,
  QubixSlotPanels,
  useSlotItems,
  type SlotBlockProps,
} from "../../integration";
import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { createRendererFromCatalog } from "../../runtime/createRendererFromCatalog";

import { hitTest } from "./geometry";

import type { EmbeddedEnvironment } from "../provider/context";

function Overlay() {
  const owner = useQubixDropOwnerProps();

  return createPortal(<div {...owner} {...getQubixDropParentProps()} />, document.body);
}

function Group({ children }: SlotBlockProps) {
  return <Box {...defaultBoxProps} children={Array.isArray(children) ? children : [children]} />;
}

function Tabs({ children }: SlotBlockProps) {
  const items = useSlotItems(children, { parentBlockType: "tabs" });

  return <QubixSlotPanels items={items} activeKey="inner" keepMounted />;
}

function Carousel({ children }: SlotBlockProps) {
  const slides = useSlotItems(children);

  return (
    <div>
      {slides.map(({ key, content }) => (
        <section key={key}>{content}</section>
      ))}
    </div>
  );
}

const catalog = defineCatalog([
  defineBlock({
    type: "carousel",
    name: "Carousel",
    props: {},
    component: Carousel,
    slot: { titlePrefix: "Slide" },
  }),
  defineBlock({
    type: "group",
    name: "Group",
    props: {},
    component: Group,
    slot: { titlePrefix: "Group" },
  }),
  defineBlock({
    type: "tabs",
    name: "Tabs",
    props: {},
    component: Tabs,
    slot: { titlePrefix: "Tab" },
  }),
  defineBlock({
    type: "overlay",
    name: "Overlay",
    props: {},
    component: Overlay,
    slot: { titlePrefix: "Body" },
  }),
]);
const runtime = createRendererFromCatalog({ catalog });
const base = { layout: {}, props: {} };
const pageConfig = {
  version: "1.0.0" as const,
  modals: {},
  blocks: [
    {
      ...base,
      type: "group" as const,
      id: "outer",
      children: [
        { ...base, type: "overlay" as const, id: "overlay", children: [] },
        {
          ...base,
          type: "tabs" as const,
          id: "tabs",
          children: [{ ...base, type: "group" as const, id: "inner", children: [] }],
        },
      ],
    },
  ],
};
const env = { scope: "mine", resolvedCatalog: [], pageConfig } as unknown as EmbeddedEnvironment;

afterEach(() => {
  vi.restoreAllMocks();
});

it("resolves the nearest owner across a portal even with identical IDs in another editor", () => {
  render(
    <>
      {runtime.renderPage(pageConfig, { nodeScope: "mine" })}
      {runtime.renderPage(pageConfig, { nodeScope: "other" })}
    </>,
  );

  const portal = document.querySelector('[data-qubix-drop-scope="mine"]')!;

  expect(portal.getAttribute("data-qubix-drop-owner")).toBe("overlay");
  expect(portal.hasAttribute("data-qubix-node-id")).toBe(false);
  vi.spyOn(document, "elementFromPoint").mockReturnValue(portal);
  expect(hitTest(env, 10, 10)?.position).toMatchObject({ id: "overlay", side: "inside" });
  expect(hitTest({ ...env, scope: "other" }, 10, 10)).toBeUndefined();
});

it("targets the inner Box directly through a tab panel", () => {
  const { container } = render(runtime.renderPage(pageConfig, { nodeScope: "mine" }));
  const parent = container.querySelector(
    '[role="tabpanel"] [data-qubix-node-id="inner"] [data-qubix-drop-parent]',
  )!;

  expect(parent.closest('[role="tabpanel"]')?.hasAttribute("data-qubix-drop-parent")).toBe(false);
  vi.spyOn(document, "elementFromPoint").mockReturnValue(parent);
  expect(hitTest(env, 5, 5)?.position).toMatchObject({
    id: "inner",
    side: "inside",
    visibleIds: [],
  });
});

it("targets each slide's own Box without marking the carousel or slide wrappers", () => {
  const carouselPage = {
    ...pageConfig,
    blocks: [
      {
        ...base,
        type: "carousel" as const,
        id: "carousel",
        children: ["first", "second"].map((id) => ({
          ...base,
          type: "group" as const,
          id,
          children: [],
        })),
      },
    ],
  };
  const { container } = render(runtime.renderPage(carouselPage, { nodeScope: env.scope }));
  const pointer = vi.spyOn(document, "elementFromPoint");

  for (const id of ["first", "second"]) {
    const parent = container.querySelector(
      `section [data-qubix-node-id="${id}"] [data-qubix-drop-parent]`,
    )!;

    pointer.mockReturnValue(parent);

    const hit = hitTest({ ...env, pageConfig: carouselPage }, 5, 5);

    expect(hit?.position).toMatchObject({ id, side: "inside", visibleIds: [] });
    expect(hit?.destination?.parent).toBe(parent);
  }
});
