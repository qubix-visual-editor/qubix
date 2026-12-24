import type { QubixNode } from "@/validation";

function createFrameByComponentTypeDefault(componentType: string): QubixNode {
  throw new Error(`Unknown componentType: ${componentType}`);
}

let createFrameByComponentTypeImpl: (componentType: string) => QubixNode =
  createFrameByComponentTypeDefault;

export function configureCreateFrameByComponentType(
  createFrameByComponentType: (componentType: string) => QubixNode,
) {
  createFrameByComponentTypeImpl = createFrameByComponentType;
}

export const createFrameByComponentType = (componentType: string): QubixNode =>
  createFrameByComponentTypeImpl(componentType);
