import { getQubixDropParentProps } from "./qubixDrop";

export const SLOT_EMPTY_PLACEHOLDER_KEY = "empty";

export const EMPTY_SLOT_PLACEHOLDER = [
  <div
    key={SLOT_EMPTY_PLACEHOLDER_KEY}
    className="qubix-slot-empty"
    {...getQubixDropParentProps("column")}
  />,
];
