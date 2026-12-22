import { isContentSizedBlock } from "./contentSizedBlockTypes";

export type SupportsHeightFn = (type: string) => boolean;

/** Height resize is off for text/richText even if a host callback returns true. */
export const defaultSupportsHeight: SupportsHeightFn = (type) => !isContentSizedBlock(type);
