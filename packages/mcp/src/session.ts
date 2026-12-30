import { createTyping } from "./typing";
import { unpackMetadata, type WireMetadata } from "../../realtime-client/src/document/metadata";
import { readParticipants } from "../../realtime-client/src/session/validation";
import { createSelection } from "./selection";
import { createBatchRunner } from "./commands";
import { openConnection, waitForSync } from "./connection";
import { codec, createPageWriter, readPage } from "./document";

import type { Operation } from "./operation";

export const warning =
  "Changes are temporary. Open the editor and Save before the last participant disconnects.";

export type Room = Awaited<ReturnType<typeof connect>>;

export async function connect(link: string, endpoint: string, token: string) {
  const connection = await openConnection(link, endpoint, token);

  try {
    return createRoom(connection);
  } catch (error) {
    connection.close();

    throw error;
  }
}

function createRoom(connection: Awaited<ReturnType<typeof openConnection>>) {
  const { room, doc, provider } = connection;
  const meta = unpackMetadata(doc.getMap("__meta").toJSON() as WireMetadata);
  const runBatch = createBatchRunner(meta);
  const writer = createPageWriter(doc);
  const selection = createSelection(provider);
  const typing = createTyping(provider, selection, (id, content) => {
    runBatch(page(), [{ op: "update", id, props: { content } }]);
  });

  function select(ids: string[]) {
    check();
    typing.assertIdle();

    return selection.select(ids);
  }

  function check() {
    if (!provider.synced || !provider.isAuthenticated) {
      throw new Error("Disconnected. Rejoin the room.");
    }
  }

  function page() {
    check();

    return readPage(doc, codec);
  }

  function status() {
    check();

    return { room, participants: readParticipants(provider), warning };
  }

  async function apply(operations: Operation[]) {
    typing.assertIdle();

    const result = runBatch(page(), operations);

    writer.write(result.page);
    selection.highlight(result.affected);
    await waitForSync(provider);

    return {
      results: result.results,
      refs: result.refs,
      validation: "portable checks only",
      warning,
    };
  }

  function close() {
    typing.dispose();
    selection.dispose();
    writer.dispose();
    connection.close();
  }

  return {
    close,
    status,
    page,
    apply,
    select,
    typeText: typing.type,
    stopTyping: typing.stop,
    meta,
    check,
  };
}
