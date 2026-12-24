import { type CharacteristicsContext, type LeafFieldConfig } from "../types";

import { getPropOptions } from "./fieldPropHelpers";
import {
  ColorFieldSection,
  InputFieldSection,
  LinkFieldSection,
  SwitchFieldSection,
  TextareaFieldSection,
  UrlFieldSection,
} from "./LeafFieldSections";
import { SelectFieldSection } from "./SelectFieldSection";

export function CharacteristicFieldLeaf({
  field,
  ctx,
}: {
  field: LeafFieldConfig;
  ctx: CharacteristicsContext;
}) {
  const currentValue = ctx.getProp(field.key, field.defaultValue, getPropOptions(field));

  switch (field.type) {
    case "select":
      return <SelectFieldSection field={field} ctx={ctx} currentValue={currentValue} />;
    case "switch":
      return <SwitchFieldSection field={field} ctx={ctx} currentValue={currentValue} />;
    case "input":
      return <InputFieldSection field={field} ctx={ctx} currentValue={currentValue} />;
    case "textarea":
      return <TextareaFieldSection field={field} ctx={ctx} currentValue={currentValue} />;
    case "url":
      return <UrlFieldSection field={field} ctx={ctx} currentValue={currentValue} />;
    case "link":
      return <LinkFieldSection field={field} ctx={ctx} currentValue={currentValue} />;
    case "color":
      return <ColorFieldSection field={field} ctx={ctx} currentValue={currentValue} />;
  }
}
