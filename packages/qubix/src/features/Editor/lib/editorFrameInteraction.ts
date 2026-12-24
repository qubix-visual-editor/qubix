export function getClosestBlockId(target: EventTarget | null): string | undefined {
  if (!(target instanceof HTMLElement)) {
    return undefined;
  }

  return target.closest<HTMLElement>("[data-qubix-node-id]")?.dataset.qubixNodeId;
}

/** True when the event target belongs to a nested block, not `frameId`. */
export function isEventOnDescendantBlock(
  event: { target: EventTarget | null },
  frameId: string,
): boolean {
  const clickedBlockId = getClosestBlockId(event.target);

  return Boolean(clickedBlockId && clickedBlockId !== frameId);
}
