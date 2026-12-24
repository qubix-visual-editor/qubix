export function getSelectOptionByKey<T extends string | number>(
  options: readonly T[],
  key: string,
): T | undefined {
  return options.find((option) => String(option) === key);
}
