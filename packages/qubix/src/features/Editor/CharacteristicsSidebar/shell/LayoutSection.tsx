import { t } from "@qubix-editor/locale";
import { memo } from "react";

import { isContentSizedBlock } from "@/shared/contentSizedBlockTypes";
import { useEditorSettings } from "@/shared/editorApiContext";
import { type QubixNode } from "@/validation";

import { useFramePatch } from "../../lib/useFramePatch";
import { areLayoutSectionPropsEqual } from "../Characteristics/form/characteristicsRenderEquality";

import { LayoutFields } from "./LayoutFields";
import { useResponsiveLayoutEditor } from "./useResponsiveLayoutEditor";

type LayoutSectionProps = {
  block: QubixNode;
  targetBlockIds?: string[];
};

export const LayoutSection = memo(function LayoutSection({
  block,
  targetBlockIds = [block.id],
}: LayoutSectionProps) {
  const { supportsHeight } = useEditorSettings();
  const patchFrame = useFramePatch(block, targetBlockIds);
  const { activeLayout, updateLayoutField, changeMaxWidth, changeHeight, resetPadding } =
    useResponsiveLayoutEditor({
      layout: block.layout,
      onChange: (layout) => patchFrame({ layout }),
    });

  return (
    <LayoutFields
      layout={activeLayout}
      attrs={block.attrs}
      onAttrsReset={() => patchFrame({ attrs: undefined })}
      showHeight={!isContentSizedBlock(block.type) && supportsHeight(block.type)}
      showAlignment
      alignmentLabel={t("properties.alignment")}
      paddingTitle={t("layout.padding")}
      showResetButtons
      onMaxWidthChange={changeMaxWidth}
      onMaxWidthReset={() => changeMaxWidth("")}
      onHeightChange={changeHeight}
      onHeightReset={() => changeHeight("")}
      onPaddingChange={updateLayoutField}
      onAttrsChange={(attrs) => patchFrame({ attrs })}
      onPaddingReset={resetPadding}
      onAlignmentChange={(alignment) => updateLayoutField("alignment", alignment)}
    />
  );
}, areLayoutSectionPropsEqual);
