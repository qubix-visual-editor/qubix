import { useCallback } from "react";

import { getLayoutForMode } from "@/integration";
import { type QubixLayout, type DeviceLayout, type DeviceTuple } from "@/validation";

import { PADDING_FIELDS } from "../../lib/paddingValue";
import { clearPropForMode } from "../../lib/updateProp";
import { useResponsiveTupleEditor } from "../../lib/useResponsiveTupleEditor";

type UseResponsiveLayoutEditorParams = {
  layout?: QubixLayout;
  onChange: (layoutPatch: Partial<QubixLayout>) => void;
};

export function useResponsiveLayoutEditor({ layout, onChange }: UseResponsiveLayoutEditorParams) {
  const {
    active: activeLayout,
    updateField: updateLayoutField,
    qubixMode,
  } = useResponsiveTupleEditor<QubixLayout, DeviceLayout>({
    source: layout,
    resolve: getLayoutForMode,
    onChange,
    clearOnUndefined: true,
  });

  const changeMaxWidth = useCallback(
    (value: string) => {
      updateLayoutField("maxWidth", value === "" ? undefined : Number(value));
    },
    [updateLayoutField],
  );

  const changeHeight = useCallback(
    (value: string) => {
      updateLayoutField("height", value === "" ? undefined : Number(value));
    },
    [updateLayoutField],
  );

  const resetPadding = useCallback(() => {
    const patch: Partial<QubixLayout> = {};

    for (const field of PADDING_FIELDS) {
      const currentTuple = layout?.[field];

      patch[field] = clearPropForMode(
        currentTuple as DeviceTuple<DeviceLayout[typeof field]> | undefined,
        qubixMode,
      ) as QubixLayout[typeof field];
    }

    onChange(patch);
  }, [layout, qubixMode, onChange]);

  return {
    activeLayout,
    updateLayoutField,
    changeMaxWidth,
    changeHeight,
    resetPadding,
  };
}
