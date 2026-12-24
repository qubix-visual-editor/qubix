import { Button } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { RotateCcw } from "lucide-react";

import styles from "./styles.module.scss";

type ResetFieldButtonProps = {
  isDisabled?: boolean;
  onPress: () => void;
};

export function ResetFieldButton({ isDisabled, onPress }: ResetFieldButtonProps) {
  return (
    <Button
      isIconOnly
      size="sm"
      variant="secondary"
      className={styles.shrinkNone}
      isDisabled={isDisabled}
      aria-label={t("properties.reset")}
      onPress={onPress}
    >
      <RotateCcw className={styles.icon} />
    </Button>
  );
}
