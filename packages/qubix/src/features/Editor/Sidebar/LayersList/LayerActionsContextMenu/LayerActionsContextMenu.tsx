import { Dropdown } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getSlotCatalogMetadata } from "@/lib/slotChildTitles";

import { type QubixNode } from "@/validation";

import { findBlockById } from "../../../lib/pageConfigReducers";
import { $mode, $pageBlockTree, $selectedFrameIds, frameSelected } from "../../../models";
import { getBlockHidden } from "../helpers";
import { LayerActionsMenuPanel } from "../LayerActionsMenuPanel";
import { useLayerActionsMenu } from "../useLayerActionsMenu";

import styles from "./styles.module.scss";

type ContextMenuCoords = {
  clientX: number;
  clientY: number;
};

type ContextMenuState = {
  blockId: string;
  clientX: number;
  clientY: number;
};

type LayerActionsContextMenuContextValue = {
  openContextMenu: (blockId: string, coords: ContextMenuCoords) => void;
  closeContextMenu: () => void;
};

const LayerActionsContextMenuContext = createContext<LayerActionsContextMenuContextValue | null>(
  null,
);

export function useLayerActionsContextMenu() {
  const context = useContext(LayerActionsContextMenuContext);

  if (!context) {
    throw new Error(
      "useLayerActionsContextMenu must be used within LayerActionsContextMenuProvider",
    );
  }

  return context;
}

type LayerActionsContextMenuProviderProps = {
  children: ReactNode;
};

export function LayerActionsContextMenuProvider({
  children,
}: LayerActionsContextMenuProviderProps) {
  const [menuState, setMenuState] = useState<ContextMenuState | null>(null);
  const selectFrame = useUnit(frameSelected);
  const selectedFrameIds = useUnit($selectedFrameIds);

  const openContextMenu = useCallback(
    (blockId: string, coords: ContextMenuCoords) => {
      if (selectedFrameIds.length <= 1) {
        selectFrame(blockId);
      }

      setMenuState({
        blockId,
        clientX: coords.clientX,
        clientY: coords.clientY,
      });
    },
    [selectFrame, selectedFrameIds.length],
  );

  const closeContextMenu = useCallback(() => {
    setMenuState(null);
  }, []);

  const contextValue = useMemo(
    () => ({
      openContextMenu,
      closeContextMenu,
    }),
    [closeContextMenu, openContextMenu],
  );

  return (
    <LayerActionsContextMenuContext.Provider value={contextValue}>
      {children}
      {menuState ? (
        <LayerActionsContextMenuHost
          blockId={menuState.blockId}
          clientX={menuState.clientX}
          clientY={menuState.clientY}
          onClose={closeContextMenu}
        />
      ) : null}
    </LayerActionsContextMenuContext.Provider>
  );
}

type LayerActionsContextMenuHostProps = {
  blockId: string;
  clientX: number;
  clientY: number;
  onClose: () => void;
};

function LayerActionsContextMenuHost({
  blockId,
  clientX,
  clientY,
  onClose,
}: LayerActionsContextMenuHostProps) {
  const pageBlocks = useUnit($pageBlockTree);
  const mode = useUnit($mode);
  const qubixMode = mode;

  const blockLocation = useMemo(() => findBlockById(pageBlocks, blockId), [blockId, pageBlocks]);

  useEffect(() => {
    if (!blockLocation) {
      onClose();
    }
  }, [blockLocation, onClose]);

  if (!blockLocation) {
    return null;
  }

  const { block, parent } = blockLocation;
  const isHidden = getBlockHidden(block, qubixMode);
  const hideVisibilityAction = Boolean(parent && getSlotCatalogMetadata(parent.type));

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <LayerActionsContextMenuDropdown
      block={block}
      blockId={blockId}
      clientX={clientX}
      clientY={clientY}
      isHidden={isHidden}
      hideVisibilityAction={hideVisibilityAction}
      onOpenChange={handleOpenChange}
      onClose={onClose}
    />
  );
}

type LayerActionsContextMenuDropdownProps = {
  block: QubixNode;
  blockId: string;
  clientX: number;
  clientY: number;
  isHidden: boolean;
  hideVisibilityAction: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
};

function LayerActionsContextMenuDropdown({
  block,
  blockId,
  clientX,
  clientY,
  isHidden,
  hideVisibilityAction,
  onOpenChange,
  onClose,
}: LayerActionsContextMenuDropdownProps) {
  const { actionSections, modalTargetItems, disabledKeys, handleAction } = useLayerActionsMenu({
    block,
    blockId,
    isHidden,
    hideVisibilityAction,
    onClose,
  });

  return (
    <Dropdown isOpen onOpenChange={onOpenChange}>
      <Dropdown.Trigger
        aria-hidden
        className={styles.contextMenuTrigger}
        style={{ left: clientX, top: clientY }}
      >
        <span className={styles.srOnly}>{t("layers.actionsAria")}</span>
      </Dropdown.Trigger>
      <Dropdown.Popover placement="bottom start">
        <LayerActionsMenuPanel
          actionSections={actionSections}
          modalTargetItems={modalTargetItems}
          disabledKeys={disabledKeys}
          onAction={handleAction}
        />
      </Dropdown.Popover>
    </Dropdown>
  );
}

export function openContextMenuFromEvent(
  openContextMenu: (blockId: string, coords: ContextMenuCoords) => void,
  blockId: string,
  event: { clientX: number; clientY: number },
) {
  openContextMenu(blockId, { clientX: event.clientX, clientY: event.clientY });
}
