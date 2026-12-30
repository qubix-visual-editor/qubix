import { expect, it } from "vitest";
import * as Y from "yjs";
import { defineBlock } from "../../qubix/src/catalog/blockCatalog";
import { serializeCatalog } from "../../qubix/src/catalog/portable";
import { coreQubixNodesCatalog } from "../../qubix/src/integration/coreBlocks";
import { field } from "../../qubix/src/schema";
import { encodePage } from "../../realtime-client/src/document/codec";
import { unpackMetadata, type WireMetadata } from "../../realtime-client/src/document/metadata";
import { deviceContract, getComponent, listComponents } from "./catalog";
import { createBatchRunner } from "./commands";
import { codec, readPage } from "./document";

const page = { version: "1", blocks: [], modals: {} };

it("delivers guidance through the room without changing the saved page or validation", () => {
  const cover = defineBlock({
    type: "cover",
    name: "Cover",
    description: "Editor description",
    props: { title: field.text({ label: "Title", default: "Hello" }) },
    ai: {
      description: "Opening section",
      usage: "Top of page",
      capabilities: ["Headline"],
      guidelines: ["Keep it short"],
      fields: { title: "First line" },
    },
  });
  const meta = serializeCatalog([cover] as Parameters<typeof serializeCatalog>[0]);
  const doc = new Y.Doc();

  try {
    Y.applyUpdate(doc, encodePage(page, codec, meta));

    const room = unpackMetadata(doc.getMap("__meta").toJSON() as WireMetadata);

    expect(room.devices?.slots).toEqual(["desktop", "mobile"]);

    const [summary] = listComponents(room);

    expect(summary).toMatchObject({
      description: "Opening section",
      usage: "Top of page",
      capabilities: ["Headline"],
      supports: { children: false, typeText: false },
    });
    expect(summary).not.toHaveProperty("props");

    const detail = getComponent(room, "cover");

    expect(detail.description).toBe("Editor description");
    expect(detail.ai?.guidelines).toEqual(["Keep it short"]);
    expect(detail.props.title).toMatchObject({
      description: "First line",
      control: "input",
      default: "Hello",
    });
    expect(readPage(doc, codec)).toEqual(page);

    const run = createBatchRunner(room);

    expect(run(page, [{ op: "insert", type: "cover" }]).page.blocks[0]).not.toHaveProperty("ai");
    expect(() => run(page, [{ op: "insert", type: "cover", props: { title: 1 } }])).toThrow();
  } finally {
    doc.destroy();
  }
});

it("derives supported edits from the catalog, including rooms without AI metadata", () => {
  const meta = serializeCatalog(coreQubixNodesCatalog as Parameters<typeof serializeCatalog>[0]);

  expect(getComponent(meta, "box").supports.children).toBe(true);
  expect(getComponent(meta, "richText").supports.typeText).toBe(true);
  expect(getComponent(meta, "image").props.url).toMatchObject({
    control: "url",
    accept: ["image/*"],
  });
  expect(getComponent(meta, "image").supports.responsiveProps).toBe(true);
  expect(getComponent(meta, "image").props.url).toMatchObject({ responsive: true });
  expect(getComponent(meta, "image").devices.slots).toEqual(["desktop", "mobile"]);
  expect(deviceContract(meta).values.split).toBe("[desktopValue, mobileValue]");
  expect(deviceContract(meta).values.shared).toBe("[value]");
  delete meta.devices;
  expect(deviceContract(meta).slots).toEqual(["desktop", "mobile"]);
  expect(getComponent(meta, "image").devices.slots).toEqual(["desktop", "mobile"]);
  delete meta.catalog.text.ai;
  expect(listComponents(meta).find((entry) => entry.type === "text")?.description).toBe(
    "Basic text block",
  );
  expect(() => getComponent(meta, "constructor")).toThrow("Unknown component");
});
