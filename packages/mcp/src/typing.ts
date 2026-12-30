import { setTimeout as delay } from "node:timers/promises";
import { z } from "zod";
import { fragment } from "../../realtime-client/src/document/codec";
import { waitForSync } from "./connection";
import { createInsertion, preview } from "./textInsertion";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import type { createSelection } from "./selection";

export const typingInput = {
  id: z.string().min(1),
  text: z.string().min(1).describe("Plain text. Newlines create paragraphs."),
  position: z.enum(["start", "end", "newParagraph"]).default("newParagraph"),
  speed: z
    .number()
    .int()
    .min(20)
    .max(200)
    .default(80)
    .describe("Characters per second when a browser is present"),
};

export type TypingInput = z.infer<z.ZodObject<typeof typingInput>>;

const CHUNK_SIZE = 4;
const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });

function browserPresent(provider: HocuspocusProvider) {
  return Array.from(provider.awareness?.getStates().values() ?? []).some(
    (state) => state.clientType === "browser",
  );
}

async function pause(ms: number, signal: AbortSignal) {
  try {
    await delay(ms, undefined, { signal });
  } catch (error) {
    if (!signal.aborted) {
      throw error;
    }
  }
}

export function createTyping(
  provider: HocuspocusProvider,
  selection: ReturnType<typeof createSelection>,
  validate: (id: string, content: string) => void,
) {
  let disposed = false;
  let active: AbortController | undefined;

  function assertIdle() {
    if (active) {
      throw new Error("Typing in progress. Wait or call stop_typing first.");
    }
  }

  function stop() {
    const typing = !!active;

    active?.abort();

    return { typing };
  }

  async function type({ id, text, position, speed }: TypingInput, signal?: AbortSignal) {
    assertIdle();
    signal?.throwIfAborted();

    const doc = provider.document;
    const xml = fragment(doc, id);

    if (!xml) {
      throw new Error("Expected an existing richText block");
    }

    const input = text.replace(/\r\n?/g, "\n");

    if (position === "start" && input.includes("\n")) {
      throw new Error("Use end or newParagraph for multiline text");
    }

    validate(id, preview(xml, position, input));

    const append = createInsertion(xml, position);
    const characters = Array.from(segmenter.segment(input), (part) => part.segment);

    active = new AbortController();

    const cancel = signal ? AbortSignal.any([signal, active.signal]) : active.signal;

    let inserted = 0;

    try {
      selection.select([id]);

      while (inserted < characters.length && !cancel.aborted) {
        if (!provider.synced || !provider.isAuthenticated || fragment(doc, id) !== xml) {
          throw new Error("Connection or typing target lost");
        }

        const live = browserPresent(provider);
        const size = live ? CHUNK_SIZE : characters.length;
        const chunk = characters.slice(inserted, inserted + size);
        const caret = append(chunk.join(""));

        inserted += chunk.length;

        if (live) {
          provider.setAwarenessField("cursor", { anchor: caret, head: caret });
        }

        if (inserted < characters.length) {
          await pause((1000 * chunk.length) / speed, cancel);
        }
      }

      await waitForSync(provider);

      return { id, inserted, stopped: inserted < characters.length };
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Typing failed";

      throw new Error(
        reason + ". Read the block before retrying. Characters inserted locally: " + inserted,
      );
    } finally {
      active = undefined;

      if (!disposed && provider.awareness?.getLocalState()) {
        provider.setAwarenessField("cursor", null);
        selection.highlight([id]);
      }
    }
  }

  function dispose() {
    disposed = true;
    stop();
  }

  return { type, stop, assertIdle, dispose };
}
