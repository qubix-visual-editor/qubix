import { expect, it } from "vitest";
import { readPeers } from "./presence";

function provider(states: [number, Record<string, unknown>][]) {
  return {
    awareness: {
      clientID: 1,
      getStates: () => new Map(states),
    },
  } as never;
}

const guest = {
  name: "Ada",
  emoji: "🦊",
  color: "#7c3aed",
  selectedIds: [],
};

it("reads voiceId from browser peers and ignores agents", () => {
  const peers = readPeers(
    provider([
      [1, { guest, clientType: "browser", voiceId: "self" }],
      [2, { guest, clientType: "browser", voiceId: "peer-voice" }],
      [3, { guest: { ...guest, name: "Qubix MCP" }, clientType: "agent", voiceId: "agent-voice" }],
    ]),
  );

  expect(peers).toEqual([
    expect.objectContaining({ id: 2, voiceId: "peer-voice" }),
    expect.objectContaining({ id: 3, agent: true }),
  ]);
  expect(peers[1].voiceId).toBeUndefined();
});
