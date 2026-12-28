import type { CreateQubixNodeFromCatalog } from "../catalog/documentCatalog";
import type { SetPropOptions } from "../schema";
import type { QubixNode } from "../validation";
import type { ReactNode } from "react";

export type CustomFieldRenderContext = {
  name: string;
  path: string;
  value: unknown;
  setValue: (value: unknown) => void;
  block: QubixNode;
  props: Record<string, unknown>;
  qubixMode: "desktop" | "mobile";
  getProp: (key: string, defaultValue?: unknown, options?: { responsive?: boolean }) => unknown;
  setProp: (key: string, value: unknown, options?: SetPropOptions) => void;
  changeFrame: (payload: QubixNode) => void;
  uploadFile?: (file: File) => Promise<string>;
  createBlock: CreateQubixNodeFromCatalog;
};

export type CustomFieldRenderer = (context: CustomFieldRenderContext) => ReactNode;

type Unwrap<T> = T extends readonly (infer Element)[] ? Unwrap<Element> : T;

export type FieldPath<Props, Depth extends number[] = []> = Depth["length"] extends 6
  ? never
  : Props extends object
    ? {
        [Key in keyof Props & string]:
          | Key
          | `${Key}.${FieldPath<Unwrap<Props[Key]>, [...Depth, 0]>}`;
      }[keyof Props & string]
    : never;
