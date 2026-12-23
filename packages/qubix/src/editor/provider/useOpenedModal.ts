import { useCallback, useState } from "react";

import type { PageConfig } from "../../validation";

export function useOpenedModal(pageConfig: PageConfig) {
  const [requestedModalId, setRequestedModalId] = useState<string | null>(null);
  const openedModalId =
    requestedModalId && pageConfig.modals[requestedModalId] ? requestedModalId : null;

  const openModal = useCallback((modalId: string) => {
    setRequestedModalId(modalId);
  }, []);

  const closeModal = useCallback(() => {
    setRequestedModalId(null);
  }, []);

  return {
    openedModalId,
    openModal,
    closeModal,
  };
}
