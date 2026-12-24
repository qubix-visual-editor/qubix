import { useCallback } from "react";
import React from "react";

import { isEditorAreaActive } from "./domUtils";

export function useEditorAreaFocus({
  isActive,
  areaRef,
}: {
  isActive?: boolean;
  areaRef?: React.RefObject<HTMLElement | null>;
}) {
  const checkIsActive = useCallback(() => {
    if (isActive === false) return false;

    if (areaRef?.current) {
      return isEditorAreaActive(areaRef);
    }

    return true;
  }, [isActive, areaRef]);

  return { checkIsActive };
}
