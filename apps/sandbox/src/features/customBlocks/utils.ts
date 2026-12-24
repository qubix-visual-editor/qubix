import type { JSX } from "react";

type CatalogComponent = (props: Record<string, unknown>) => JSX.Element | null;

export const asCatalogComponent = <TProps extends object>(
  component: (props: TProps) => JSX.Element | null,
): CatalogComponent => component as unknown as CatalogComponent;
