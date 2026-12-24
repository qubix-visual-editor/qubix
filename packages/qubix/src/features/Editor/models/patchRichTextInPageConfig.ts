import { sanitizeRichTextHtml } from "@/integration/RichText/sanitizeRichTextHtml";
import { type QubixNode } from "@/validation";

const RICH_TEXT_TYPE = "richText";

type PageConfigLike = {
  blocks: QubixNode[];
  modals?: Record<string, { blocks: QubixNode[]; title?: string }>;
};

function patchRichTextProps(props: Record<string, unknown>): Record<string, unknown> {
  const content = props.content;
  if (typeof content !== "string") {
    return props;
  }

  const sanitized = sanitizeRichTextHtml(content);
  if (sanitized === content) {
    return props;
  }

  return { ...props, content: sanitized };
}

export function patchRichTextInBlock<T extends QubixNode>(block: T): T {
  const nextChildren = block.children?.map(patchRichTextInBlock);
  const childrenChanged = Boolean(
    nextChildren && block.children?.some((child, index) => child !== nextChildren[index]),
  );

  const shouldPatchContent = block.type === RICH_TEXT_TYPE;
  const nextProps = shouldPatchContent
    ? patchRichTextProps(block.props as Record<string, unknown>)
    : (block.props as Record<string, unknown>);
  const propsChanged = shouldPatchContent && nextProps !== block.props;

  if (!propsChanged && !childrenChanged) {
    return block;
  }

  return {
    ...block,
    ...(propsChanged ? { props: nextProps as T["props"] } : null),
    ...(childrenChanged ? { children: nextChildren } : null),
  };
}

export function patchRichTextInPageConfig<T extends PageConfigLike>(config: T): T {
  const blocks = config.blocks.map(patchRichTextInBlock);
  const blocksChanged = config.blocks.some((block, index) => block !== blocks[index]);

  if (!config.modals) {
    if (!blocksChanged) {
      return config;
    }

    return { ...config, blocks };
  }

  let modalsChanged = false;
  const modals: NonNullable<T["modals"]> = {};

  for (const [modalId, modal] of Object.entries(config.modals)) {
    const modalBlocks = modal.blocks.map(patchRichTextInBlock);
    const modalBlocksChanged = modal.blocks.some((block, index) => block !== modalBlocks[index]);

    if (modalBlocksChanged) {
      modalsChanged = true;
      modals[modalId] = { ...modal, blocks: modalBlocks };
    } else {
      modals[modalId] = modal;
    }
  }

  if (!blocksChanged && !modalsChanged) {
    return config;
  }

  return {
    ...config,
    ...(blocksChanged ? { blocks } : null),
    ...(modalsChanged ? { modals } : null),
  };
}
