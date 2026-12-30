import { expect, it, vi } from "vitest";
import { admin, link, testProject, seedRoom } from "./roomFixture";
import { connect, type Room } from "../src/session";

it("joins only existing rooms, syncs two clients and respects revocation", async () => {
  const { server, endpoint, token, projectId } = await testProject();
  const clients: Room[] = [];

  try {
    await expect(connect(link, endpoint, token)).rejects.toThrow("Open this page");

    await seedRoom(endpoint, token);
    await expect(connect("https://other.test/?room=a%2Fb", endpoint, token)).rejects.toThrow("403");

    const agent = await connect(link, endpoint, token);

    clients.push(agent);

    const peer = await connect(link, endpoint, token);

    clients.push(peer);

    const result = await agent.apply([
      { op: "insert", type: "text", props: { text: "Hello" }, ref: "greeting" },
    ]);

    await expect.poll(() => peer.page().blocks[0]?.id).toBe(result.refs.greeting);
    expect(peer.page()).not.toHaveProperty("__meta");

    peer.close();
    clients.pop();

    await agent.apply([{ op: "update", id: result.refs.greeting, props: { text: "Updated" } }]);

    const returning = await connect(link, endpoint, token);

    clients.push(returning);
    expect(returning.page().blocks[0].props.text).toBe("Updated");

    await fetch(endpoint + "/realtime/admin/projects/" + projectId + "/token", {
      method: "DELETE",
      headers: admin,
    });

    await vi.waitFor(() => expect(agent.check).toThrow("Disconnected"));
  } finally {
    for (const client of clients) {
      client.close();
    }

    await server.destroy();
  }
}, 20000);

it("counts each MCP connection toward the five available seats", async () => {
  const { server, endpoint, token } = await testProject();
  const clients: Room[] = [];

  try {
    await seedRoom(endpoint, token);

    for (let i = 0; i < 5; i++) {
      clients.push(await connect(link, endpoint, token));
    }

    await expect(connect(link, endpoint, token)).rejects.toThrow("Room full");
  } finally {
    clients.forEach((client) => client.close());
    await server.destroy();
  }
});
