import { t } from "@qubix-editor/locale";

import type { useDestination } from "./useDestination";

export function PhoneDestination({
  destination,
}: {
  destination: ReturnType<typeof useDestination>;
}) {
  const { options, index, select } = destination;
  return (
    <select
      style={{ minHeight: 44, width: "100%" }}
      aria-label={t("phone.destination")}
      value={index}
      onChange={(event) => select(Number(event.target.value))}
    >
      {options.map((label, i) => (
        <option key={i} value={i}>
          {label}
        </option>
      ))}
    </select>
  );
}
