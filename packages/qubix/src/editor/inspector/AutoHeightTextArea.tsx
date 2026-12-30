import { TextArea } from "@heroui/react";
import { useLayoutEffect, useRef } from "react";

import styles from "./inspector.module.css";

function syncTextAreaHeight(element: HTMLTextAreaElement, maxRows?: number) {
  element.style.height = "auto";

  const computed = getComputedStyle(element);
  const lineHeight = Number.parseFloat(computed.lineHeight) || 16;
  const padding =
    Number.parseFloat(computed.paddingTop) + Number.parseFloat(computed.paddingBottom);
  const border =
    Number.parseFloat(computed.borderTopWidth) + Number.parseFloat(computed.borderBottomWidth);
  const nextHeight = element.scrollHeight + border;
  const maxHeight = maxRows && maxRows > 0 ? lineHeight * maxRows + padding + border : Infinity;

  element.style.height = `${Math.min(nextHeight, maxHeight)}px`;
  element.style.overflowY = nextHeight > maxHeight ? "auto" : "hidden";
}

export function AutoHeightTextArea({
  value,
  onChange,
  placeholder,
  disabled,
  minRows = 1,
  maxRows,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minRows?: number;
  maxRows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const rows = Math.max(1, minRows);

  useLayoutEffect(() => {
    const element = ref.current;

    if (element) {
      syncTextAreaHeight(element, maxRows);
    }
  }, [value, rows, maxRows]);

  return (
    <TextArea
      ref={ref}
      className={styles.autoHeight}
      value={value}
      rows={rows}
      placeholder={placeholder}
      disabled={disabled}
      variant="secondary"
      fullWidth
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
