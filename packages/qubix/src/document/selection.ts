export function toggleSelectedIds(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

export function activeSelectedId(ids: string[], preferred?: string) {
  if (preferred && ids.includes(preferred)) {
    return preferred;
  }

  return ids.at(-1);
}
