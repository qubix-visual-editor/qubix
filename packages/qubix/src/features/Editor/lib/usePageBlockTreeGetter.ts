import { useProvidedScope } from "effector-react";
import { useCallback } from "react";

import { $pageBlockTree } from "../models/pageConfig";

export function usePageBlockTreeGetter() {
  const scope = useProvidedScope();

  const getNodes = useCallback(() => {
    if (!scope) {
      return [];
    }

    return scope.getState($pageBlockTree);
  }, [scope]);

  return { getNodes };
}
