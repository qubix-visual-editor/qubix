import { TextArea } from "@heroui/react";
import { useLayoutEffect, useRef } from "react";

function syncTextAreaHeight(element: HTMLTextAreaElement, maxRows?: number) {
  element.style.height = "auto";
  const computed = getComputedStyle(element);
  const lineHeight = Number.parseFloat(computed.lineHeight) || 16;
  const padding =
    Number.parseFloat(computed.paddingTop) + Number.parseFloat(computed.paddingBottom);
  const border =
    Number.parseFloat(computed.borderTopWidth) + Number.parseFloat(computed.borderBottomWidth);
  const nextHeight = element.scrollHeight;

  if (maxRows && maxRows > 0) {
    const maxHeight = lineHeight * maxRows + padding + border;

    if (nextHeight > maxHeight) {
      element.style.height = `${maxHeight}px`;
      element.style.overflowY = "auto";
      return;
    }
  }

  element.style.height = `${nextHeight}px`;
  element.style.overflowY = "hidden";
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
  const hostRef = useRef<HTMLSpanElement>(null);
  const rows = Math.max(1, minRows);

  useLayoutEffect(() => {
    const element = hostRef.current?.querySelector("textarea");

    if (element) {
      syncTextAreaHeight(element, maxRows);
    }
  }, [value, rows, maxRows]);

  return (
    <span ref={hostRef} style={{ display: "contents" }}>
      <TextArea
        value={value}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        variant="secondary"
        fullWidth
        onChange={(event) => {
          onChange(event.target.value);
          syncTextAreaHeight(event.currentTarget, maxRows);
        }}
      />
    </span>
  );
}
