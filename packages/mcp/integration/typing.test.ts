import { expect, it } from "vitest";
import * as Y from "yjs";
import { fragment } from "../../realtime-client/src/document/codec";
import { openConnection } from "../src/connection";
import { codec } from "../src/document";
import { link, testProject, seedRoom } from "./roomFixture";
import { connect, type Room } from "../src/session";

it("streams at a shared caret and keeps peer edits when stopped", async () => {
  const { server, endpoint, token } = await testProject();

  let agent: Room | undefined;
  let peer: Awaited<ReturnType<typeof openConnection>> | undefined;

  try {
    await seedRoom(endpoint, token);
    agent = await connect(link, endpoint, token);

    const {
      refs: { body: id },
    } = await agent.apply([
      { op: "insert", type: "richText", ref: "body", props: { content: "<p>First</p>" } },
    ]);
    const options = { id, position: "end", speed: 20 } as const;

    await agent.typeText({ ...options, text: " offline" });
    peer = await openConnection(link, endpoint, token);

    const { provider, doc } = peer;
    const xml = fragment(doc, id)!;

    expect(codec.read(xml)).toBe("<p>First offline</p>");

    provider.setAwarenessField("clientType", "browser");

    const room = agent;

    await expect
      .poll(() => room.status().participants.some((p) => p.clientType === "browser"))
      .toBe(true);

    const cursor = () =>
      Array.from(provider.awareness!.getStates().values()).find((p) => p.clientType === "agent")
        ?.cursor;
    const writing = agent.typeText({ ...options, text: " abcdefghijklmnopqrstuvwxyz" });

    await expect.poll(cursor).toBeTruthy();
    await expect(agent.typeText({ ...options, text: "overlap" })).rejects.toThrow("in progress");

    const point = Y.createAbsolutePositionFromRelativePosition(
      Y.createRelativePositionFromJSON(cursor().head),
      doc,
    );

    expect(point?.type).toBeInstanceOf(Y.XmlText);
    (point!.type as Y.XmlText).insert(0, "Peer ");

    await expect.poll(() => codec.read(xml)).toContain("Peer First offline abcdefg");
    agent.stopTyping();

    const result = await writing;

    expect(result.stopped).toBe(true);
    expect(result.inserted).toBeLessThan(27);
    await expect.poll(cursor).toBeNull();
    await expect.poll(() => room.page().blocks[0].props.content).toBe(codec.read(xml));
  } finally {
    peer?.close();
    agent?.close();
    await server.destroy();
  }
}, 15000);
