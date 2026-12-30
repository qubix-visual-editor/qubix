import { canvasFor } from "../../qubix/src/document/canvas";
import type { PageConfig } from "../../qubix/src/validation";
import { nodes } from "../../realtime-client/src/document/codec";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import type { Operation } from "./operation";

export const MAX_SELECTION = 100;

export const HIGHLIGHT_MS = 5000;

const agent = { name: "Qubix MCP", emoji: "🤖", color: "#6842dd" };

export function affectedBlocks(
  op: Operation,
  result: string | string[] | boolean,
  resolve: (id: string) => string,
  page: PageConfig,
  current: () => PageConfig,
): string[] {
  if (
    result === "unchanged" ||
    op.op === "createModal" ||
    op.op === "renameModal" ||
    op.op === "removeModal"
  ) {
    return [];
  }

  if (op.op === "insertTemplate") {
    const modal = op.modalId && resolve(op.modalId);
    const previous = new Set(canvasFor(page, modal).blocks.map((block) => block.id));

    return canvasFor(current(), modal)
      .blocks.map((block) => block.id)
      .filter((id) => !previous.has(id));
  }

  if (op.op === "drop" && op.item.type === "layer") {
    return op.item.ids.map(resolve);
  }

  // Creation and grouping commands return the new IDs, not the source IDs.
  if (Array.isArray(result)) {
    return result;
  }

  if (typeof result === "string") {
    return [result];
  }

  if ("ids" in op && op.ids?.length) {
    return op.ids.map(resolve);
  }

  return "id" in op ? [resolve(op.id)] : [];
}

export function createSelection(
  provider: Pick<HocuspocusProvider, "document" | "setAwarenessField">,
) {
  const blocks = nodes(provider.document);

  let selectedIds: string[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  function publish(ids: string[]) {
    selectedIds = ids;
    provider.setAwarenessField("guest", { ...agent, selectedIds });
  }

  function select(ids: string[]) {
    const unique = [...new Set(ids)];

    for (const id of unique) {
      if (!blocks.has(id)) {
        throw new Error("Missing block: " + id);
      }
    }

    clearTimeout(timer);
    publish(unique);

    return { selectedIds };
  }

  function highlight(ids: string[]) {
    const visible = ids.filter((id) => blocks.has(id)).slice(0, MAX_SELECTION);

    select(visible);

    if (visible.length) {
      timer = setTimeout(() => publish([]), HIGHLIGHT_MS);
    }
  }

  function prune() {
    if (selectedIds.some((id) => !blocks.has(id))) {
      publish(selectedIds.filter((id) => blocks.has(id)));
    }
  }

  function dispose() {
    clearTimeout(timer);
    blocks.unobserve(prune);
  }

  provider.setAwarenessField("user", { name: agent.name, color: agent.color });
  publish([]);
  blocks.observe(prune);

  return { select, highlight, dispose };
}
