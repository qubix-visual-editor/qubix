/**
 * Generates a unique ID for blocks.
 * @returns A unique string ID prefixed with "id_"
 */
export const generateId = (): string => {
  return `id_${Math.random().toString(16).slice(2)}`;
};

export function generateModalId(modals: Record<string, unknown>) {
  let id: string;

  do {
    id = "modal-" + (globalThis.crypto?.randomUUID?.() ?? generateId());
  } while (Object.hasOwn(modals, id));

  return id;
}
