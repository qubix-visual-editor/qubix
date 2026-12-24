import { useUnit } from "effector-react";
import { type ReactNode } from "react";

import { DeviceModeTabs } from "../../EditorHeader/DeviceModeTabs";
import { HistoryControls } from "../../EditorHeader/HistoryControls";
import { ThemeSwitcher } from "../../EditorHeader/ThemeSwitcher";
import {
  $canRedo,
  $canUndo,
  $mode,
  $previewEnabled,
  modeChanged,
  previewChanged,
  redo,
  undo,
} from "../../models";
import { floatingChromeStyles } from "../../styles";

import { ChromeToolbarButtons } from "./ChromeToolbarButtons";
import { PreviewToggle } from "./PreviewToggle";

type PreviewToolbarProps = {
  zoomControl?: ReactNode;
};

export function PreviewToolbar({ zoomControl }: PreviewToolbarProps) {
  const previewEnabled = useUnit($previewEnabled);
  const changePreview = useUnit(previewChanged);
  const [mode, changeMode] = useUnit([$mode, modeChanged]);
  const [canUndo, canRedo, goLeft, goRight] = useUnit([$canUndo, $canRedo, undo, redo]);

  return (
    <div className={floatingChromeStyles.floatingToolbar}>
      {previewEnabled ? (
        <>
          <DeviceModeTabs mode={mode} onChangeMode={changeMode} />
          <div className={floatingChromeStyles.floatingToolbarSeparator} />
        </>
      ) : zoomControl ? (
        <>
          {zoomControl}
          <div className={floatingChromeStyles.floatingToolbarSeparator} />
        </>
      ) : null}
      {!previewEnabled ? (
        <>
          <HistoryControls canUndo={canUndo} canRedo={canRedo} goLeft={goLeft} goRight={goRight} />
          <div className={floatingChromeStyles.floatingToolbarSeparator} />
          <ChromeToolbarButtons />
          <div className={floatingChromeStyles.floatingToolbarSeparator} />
        </>
      ) : null}
      <ThemeSwitcher />
      <div className={floatingChromeStyles.floatingToolbarSeparator} />
      <PreviewToggle previewEnabled={previewEnabled} onToggle={changePreview} />
    </div>
  );
}
