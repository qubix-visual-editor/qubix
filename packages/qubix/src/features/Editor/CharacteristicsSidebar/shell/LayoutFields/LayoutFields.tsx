import { t } from "@qubix-editor/locale";

import { type DeviceLayout, type Layout } from "@/validation";
import { type Attrs } from "@/validation/types";

import { type PaddingField } from "../../../lib/paddingValue";
import { AttrsSection } from "../AttrsSection";
import { AlignmentTabs, PaddingGrid, ResettableNumberInput, SectionTitle } from "../formPrimitives";

import styles from "./styles.module.scss";

type LayoutFieldsProps = {
  title?: string;
  layout?: DeviceLayout;
  attrs?: Attrs;
  showHeight?: boolean;
  showAlignment?: boolean;
  showResetButtons?: boolean;
  paddingTitle?: string;
  onMaxWidthChange: (value: string) => void;
  onMaxWidthReset?: () => void;
  onHeightChange?: (value: string) => void;
  onHeightReset?: () => void;
  onPaddingChange: (field: PaddingField, value: string) => void;
  onAttrsChange?: (attrs: Attrs) => void;
  onAttrsReset?: () => void;
  onPaddingReset?: () => void;
  onAlignmentChange?: (alignment: Layout) => void;
  alignmentLabel?: string;
};

export function LayoutFields({
  title,
  layout,
  attrs,
  onAttrsChange,
  onAttrsReset,
  showHeight = false,
  showAlignment = false,
  showResetButtons = false,
  paddingTitle,
  onMaxWidthChange,
  onMaxWidthReset,
  onHeightChange,
  onHeightReset,
  onPaddingChange,
  onPaddingReset,
  onAlignmentChange,
  alignmentLabel,
}: LayoutFieldsProps) {
  const sizeFields = showHeight ? (
    <div className={styles.gridTwo}>
      <ResettableNumberInput
        label={t("layout.maxWidth")}
        prefix="W"
        compact
        value={layout?.maxWidth}
        showReset={showResetButtons}
        onChange={onMaxWidthChange}
        onReset={onMaxWidthReset}
      />
      <ResettableNumberInput
        label={t("layout.height")}
        prefix="H"
        compact
        value={layout?.height}
        showReset={showResetButtons}
        onChange={(value) => onHeightChange?.(value)}
        onReset={onHeightReset}
      />
    </div>
  ) : (
    <ResettableNumberInput
      label={t("layout.maxWidth")}
      prefix="W"
      compact
      value={layout?.maxWidth}
      showReset={showResetButtons}
      onChange={onMaxWidthChange}
      onReset={onMaxWidthReset}
    />
  );

  return (
    <div className={styles.root}>
      {title ? <SectionTitle responsive>{title}</SectionTitle> : null}
      <div className={styles.stack}>
        {showAlignment && onAlignmentChange ? (
          <AlignmentTabs
            label={alignmentLabel}
            iconsOnly
            value={layout?.alignment}
            onChange={onAlignmentChange}
          />
        ) : null}
        {sizeFields}
        {paddingTitle ? <SectionTitle responsive>{paddingTitle}</SectionTitle> : null}
        <PaddingGrid layout={layout} onChange={onPaddingChange} onReset={onPaddingReset} />
        {onAttrsChange ? (
          <AttrsSection attrs={attrs} onChange={onAttrsChange} onReset={onAttrsReset} />
        ) : null}
      </div>
    </div>
  );
}
