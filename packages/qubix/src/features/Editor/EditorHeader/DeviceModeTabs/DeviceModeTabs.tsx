import { Tooltip } from "@heroui/react";
import clsx from "clsx";
import { Monitor, Smartphone } from "lucide-react";

import { floatingChromeStyles } from "@/features/Editor/styles";

import { DEVICE_MODES, getDeviceModeLabel, type Mode } from "../../models";

import styles from "./styles.module.scss";

type DeviceModeTabsProps = {
  mode: Mode;
  onChangeMode: (mode: Mode) => void;
};

const MODE_ICONS = {
  mobile: Smartphone,
  desktop: Monitor,
} as const satisfies Record<Mode, typeof Monitor>;

export function DeviceModeTabs({ mode, onChangeMode }: DeviceModeTabsProps) {
  return (
    <div className={styles.root}>
      {DEVICE_MODES.map(({ key }) => {
        const Icon = MODE_ICONS[key];
        const isActive = mode === key;
        const label = getDeviceModeLabel(key);

        return (
          <Tooltip key={key} delay={300}>
            <Tooltip.Trigger>
              <button
                type="button"
                className={clsx(
                  floatingChromeStyles.iconButton,
                  isActive
                    ? floatingChromeStyles.iconButtonActive
                    : floatingChromeStyles.iconButtonInactive,
                )}
                onClick={() => onChangeMode(key)}
                aria-label={label}
                aria-pressed={isActive}
              >
                <Icon className={styles.icon} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content>{label}</Tooltip.Content>
          </Tooltip>
        );
      })}
    </div>
  );
}
