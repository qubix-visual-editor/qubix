import { Tooltip } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { useUnit } from "effector-react";
import { Moon, Sun } from "lucide-react";

import { $editorTheme, editorThemeChanged, type EditorTheme } from "@/features/Editor/models";
import { floatingChromeStyles } from "@/features/Editor/styles";

import styles from "./styles.module.scss";

const THEME_OPTIONS = [
  { key: "light" as const, getLabel: () => t("theme.light"), Icon: Sun },
  { key: "dark" as const, getLabel: () => t("theme.dark"), Icon: Moon },
] as const satisfies ReadonlyArray<{
  key: EditorTheme;
  getLabel: () => string;
  Icon: typeof Sun;
}>;

export function ThemeSwitcher() {
  const [theme, changeTheme] = useUnit([$editorTheme, editorThemeChanged]);

  return (
    <div className={styles.root}>
      {THEME_OPTIONS.map(({ key, getLabel, Icon }) => {
        const isActive = theme === key;
        const label = getLabel();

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
                onClick={() => changeTheme(key)}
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
