import type { PageConfig, QubixNode } from "@/validation";

export function applySlotChildLayerTitles<Block extends QubixNode>(
  block: Block,
  prefix?: string,
): Block {
  if (!prefix || !block.children?.some((child) => child.type === "box" && !child.layerTitle))
    return block;

  return {
    ...block,
    children: block.children.map((slot, index) =>
      slot.type === "box" && !slot.layerTitle
        ? { ...slot, layerTitle: `${prefix} ${index + 1}` }
        : slot,
    ),
  };
}

// Title new slots after a structural edit, without rewriting unrelated blocks or old snapshots.
export function titleChangedSlots(
  previous: PageConfig,
  next: PageConfig,
  prefixes: ReadonlyMap<string, string>,
) {
  function visit(before: QubixNode[], after: QubixNode[]): QubixNode[] {
    if (before === after) return after;

    let result: QubixNode[] | undefined;
    let byId: Map<string, QubixNode> | undefined;

    after.forEach((block, index) => {
      if (!block.children?.length) return;

      let old: QubixNode | undefined = before[index];

      if (old?.id !== block.id) {
        byId ??= new Map(before.map((node) => [node.id, node]));
        old = byId.get(block.id);
      }

      if (old === block || old?.children === block.children) return;

      const prior = old?.children ?? [];
      const children = visit(prior, block.children);

      let updated = children === block.children ? block : { ...block, children };

      if (
        prior.length !== children.length ||
        children.some((child, i) => child.id !== prior[i]?.id)
      ) {
        updated = applySlotChildLayerTitles(updated, prefixes.get(block.type));
      }

      if (updated !== block) {
        result ??= after.slice();
        result[index] = updated;
      }
    });

    return result ?? after;
  }

  if (!prefixes.size || previous === next) return next;

  const blocks = visit(previous.blocks, next.blocks);

  let modals = next.modals;

  if (previous.modals !== modals) {
    for (const [id, modal] of Object.entries(modals ?? {})) {
      const children = visit(previous.modals?.[id]?.blocks ?? [], modal.blocks);

      if (children !== modal.blocks) modals = { ...modals, [id]: { ...modal, blocks: children } };
    }
  }

  return blocks === next.blocks && modals === next.modals ? next : { ...next, blocks, modals };
}
