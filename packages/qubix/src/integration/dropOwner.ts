import { createContext, useContext } from "react";

type DropOwner = { id: string; scope: string };

export const DropOwnerContext = createContext<DropOwner | null>(null);

export type QubixDropOwnerProps = {
  "data-qubix-drop-owner"?: string;
  "data-qubix-drop-scope"?: string;
};

/** Spread on the content container inside a React portal. */
export function useQubixDropOwnerProps(): QubixDropOwnerProps {
  const owner = useContext(DropOwnerContext);

  return owner ? { "data-qubix-drop-owner": owner.id, "data-qubix-drop-scope": owner.scope } : {};
}
