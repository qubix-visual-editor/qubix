import { Modal, useOverlayState } from "@heroui/react";
import clsx from "clsx";
import { type ReactNode } from "react";

import styles from "./styles.module.scss";

type EditorModalProps = {
  isOpen: boolean;
  onClose: () => void;
  size?: "xs" | "sm" | "md" | "lg" | "full" | "cover";
  scroll?: "inside" | "outside";
  placement?: "auto" | "top" | "center" | "bottom";
  containerClassName?: string;
  children: ReactNode;
};

export function EditorModal({
  isOpen,
  onClose,
  size = "md",
  scroll = "inside",
  placement = "center",
  containerClassName,
  children,
}: EditorModalProps) {
  const state = useOverlayState({
    isOpen,
    onOpenChange: (open) => {
      if (!open) {
        onClose();
      }
    },
  });

  return (
    <Modal state={state}>
      <Modal.Backdrop>
        <Modal.Container
          placement={placement}
          scroll={scroll}
          size={size}
          className={clsx(styles.container, containerClassName)}
        >
          <Modal.Dialog className={styles.dialog}>{children}</Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
