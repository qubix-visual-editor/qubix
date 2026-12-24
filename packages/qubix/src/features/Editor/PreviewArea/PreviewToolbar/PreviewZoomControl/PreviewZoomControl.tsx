import { Dropdown, Kbd } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { Check, ChevronDown } from "lucide-react";
import { type Key } from "react";

import { floatingChromeStyles } from "../../../styles";

import { usePreviewZoomControl, ZOOM_PRESETS } from "./usePreviewZoomControl";

import styles from "./styles.module.scss";

type ZoomMenuRowProps = {
  label: string;
  shortcut?: string;
  showCheck?: boolean;
};

function ZoomMenuRow({ label, shortcut, showCheck = false }: ZoomMenuRowProps) {
  return (
    <div className={styles.zoomMenuRow}>
      <div className={styles.zoomMenuMain}>
        <span className={styles.zoomCheckSlot}>
          {showCheck ? <Check className={styles.zoomCheckIcon} aria-hidden="true" /> : null}
        </span>
        <span>{label}</span>
      </div>
      {shortcut ? <Kbd>{shortcut}</Kbd> : null}
    </div>
  );
}

export function PreviewZoomControl() {
  const {
    zoom,
    zoomPercent,
    mod,
    setZoom,
    handleZoomIn,
    handleZoomOut,
    fitToScreen,
    resetTo100,
    isActiveZoomPreset,
  } = usePreviewZoomControl();

  const handleAction = (key: Key) => {
    switch (key) {
      case "zoomIn":
        handleZoomIn();
        break;
      case "zoomOut":
        handleZoomOut();
        break;
      case "fitToScreen":
        fitToScreen();
        break;
      case "preset:1":
        resetTo100();
        break;
      default:
        if (typeof key === "string" && key.startsWith("preset:")) {
          const presetValue = Number(key.slice("preset:".length));
          setZoom(presetValue);
        }
        break;
    }
  };

  const zoomInLabel = t("preview.zoomIn");
  const zoomOutLabel = t("preview.zoomOut");
  const zoomToFitLabel = t("preview.zoomToFit");

  return (
    <Dropdown>
      <Dropdown.Trigger>
        <button
          type="button"
          className={clsx(styles.zoomTrigger, floatingChromeStyles.chromeHover)}
          aria-label={t("preview.zoomAria", { percent: zoomPercent })}
        >
          {zoomPercent}%
          <ChevronDown className={styles.zoomChevron} aria-hidden="true" />
        </button>
      </Dropdown.Trigger>

      <Dropdown.Popover placement="top end" className={styles.zoomPopover}>
        <Dropdown.Menu aria-label={t("preview.zoomControlsAria")} onAction={handleAction}>
          <Dropdown.Section>
            <Dropdown.Item id="zoomIn" textValue={zoomInLabel}>
              <ZoomMenuRow label={zoomInLabel} shortcut={`${mod} +`} />
            </Dropdown.Item>
            <Dropdown.Item id="zoomOut" textValue={zoomOutLabel}>
              <ZoomMenuRow label={zoomOutLabel} shortcut={`${mod} -`} />
            </Dropdown.Item>
            <Dropdown.Item id="fitToScreen" textValue={zoomToFitLabel}>
              <ZoomMenuRow label={zoomToFitLabel} shortcut="Shift 1" />
            </Dropdown.Item>
          </Dropdown.Section>
          <Dropdown.Section>
            {ZOOM_PRESETS.map(({ label, value }) => (
              <Dropdown.Item
                key={value}
                id={`preset:${value}`}
                textValue={label}
                aria-current={isActiveZoomPreset(zoom, value) ? "true" : undefined}
              >
                <ZoomMenuRow
                  label={label}
                  shortcut={value === 1 ? `${mod} 0` : undefined}
                  showCheck={isActiveZoomPreset(zoom, value)}
                />
              </Dropdown.Item>
            ))}
          </Dropdown.Section>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
