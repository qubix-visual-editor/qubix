import { memo } from "react";

import { useEditorApi } from "@/shared/editorApiContext";

import { areCharacteristicFieldPropsEqual } from "../form/characteristicsRenderEquality";
import {
  type CharacteristicsContext,
  type CharacteristicsFieldConfig,
  type ItemFieldConfig,
} from "../types";

import { CharacteristicFieldLeaf } from "./CharacteristicFieldLeaf";
import { ListFieldSection } from "./ListFieldSection";
import { ObjectFieldSection } from "./ObjectFieldSection";

type Props = {
  field: CharacteristicsFieldConfig | ItemFieldConfig;
  ctx: CharacteristicsContext;
};

export const CharacteristicField = memo(({ field, ctx }: Props) => {
  const { persistence, runtime } = useEditorApi();

  if (field.type === "custom") {
    if (!runtime) {
      throw new Error("[CharacteristicField]: custom fields require EditorRuntime");
    }

    return (
      <>
        {field.render({
          ...ctx,
          uploadFile: persistence.uploadFile,
          createBlock: runtime.createQubixNode,
        })}
      </>
    );
  }

  if (field.type === "list") {
    return <ListFieldSection field={field} ctx={ctx} />;
  }

  if (field.type === "object") {
    return <ObjectFieldSection field={field} ctx={ctx} />;
  }

  return <CharacteristicFieldLeaf field={field} ctx={ctx} />;
}, areCharacteristicFieldPropsEqual);
