import { type ReactNode } from "react";

import { FieldLabel } from "../../shared";

export function CharacteristicFieldLabel({
  field,
  children,
}: {
  field: { label?: string; responsive?: boolean };
  children?: ReactNode;
}) {
  return <FieldLabel responsive={field.responsive}>{children ?? field.label}</FieldLabel>;
}
