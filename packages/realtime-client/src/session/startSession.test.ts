import { afterEach, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { readPage } from "../document/codec";
import type { Api } from "../types";
import { openConnection } from "./connection";
import { startSession } from "./startSession";

vi.mock("./connection", () => ({ openConnection: vi.fn() }));
vi.mock("../document/textCodec", () => ({ textCodec: () => ({}) }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const original = { version: "1", blocks: [], modals: {} };

const draft = { ...original, version: "draft" };

it.each([true, false])("seeds a new room and handles expiry (template: %s)", async (templated) => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ id: null }))
    .mockResolvedValueOnce(Response.json({ id: "first", created: true }))
    .mockResolvedValueOnce(Response.json({ id: null }))
    .mockResolvedValueOnce(Response.json({ id: "second", created: true }));

  vi.stubGlobal("fetch", fetch);

  const connect = vi.mocked(openConnection);

  connect.mockReturnValue({
    close: vi.fn(),
    update: vi.fn(),
    voiceSeat: vi.fn(),
    setVoiceId: vi.fn(),
  });

  const api: Api = {
    getConfig: () => draft,
    loadRichText: vi.fn(),
    applyRemote: vi.fn(() => true),
    attach: vi.fn(() => vi.fn()),
    notify: vi.fn(),
    overlay: null,
    selectedIds: [],
  };

  const report = vi.fn();

  const session = startSession(
    api,
    {
      endpoint: "/realtime",
      room: "website",
      token: "test",
      initialPage: templated ? original : undefined,
    },
    { name: "Guest", color: "red", emoji: "", selectedIds: [] },
    report,
    vi.fn(),
  );

  try {
    await vi.waitFor(() => expect(connect).toHaveBeenCalledOnce());

    const [, , doc, , events] = connect.mock.calls[0];

    Y.applyUpdate(doc, fetch.mock.calls[1][1].body);
    expect(readPage(doc, { read: vi.fn(), write: vi.fn() })).toEqual(templated ? original : draft);
    events.onSync({} as Parameters<typeof events.onSync>[0]);
    expect(report).toHaveBeenLastCalledWith("online");
    doc.getMap("page").set("version", "offline-edit");
    events.onRejected("permission-denied");

    if (templated) {
      await vi.waitFor(() => expect(report).toHaveBeenLastCalledWith("changed"));
      expect(fetch).toHaveBeenCalledTimes(3);
      expect(connect).toHaveBeenCalledOnce();
    } else {
      await vi.waitFor(() => expect(connect).toHaveBeenCalledTimes(2));
      expect(fetch.mock.calls[3][1].body).toEqual(Y.encodeStateAsUpdate(doc));
    }
  } finally {
    session.close();
  }
});
