import { type QubixNode } from "@/validation";

export type BlockPath = number[];

export type BlockLocation = {
  block: QubixNode;
  parent: QubixNode | null;
  path: BlockPath;
  siblings: QubixNode[];
  index: number;
};
