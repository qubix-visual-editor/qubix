export function findMatchingPreset(value: string, presets: readonly string[]): string | null {
  return presets.find((preset) => preset.toLowerCase() === value.toLowerCase()) ?? null;
}

export function resolvePresetLabel(
  value: string,
  presets: readonly string[],
  presetLabels?: Readonly<Record<string, string>>,
): string {
  const matched = findMatchingPreset(value, presets);
  if (matched && presetLabels?.[matched]) {
    return presetLabels[matched];
  }

  return value;
}

export function resolvePresetValue(
  input: string,
  presets: readonly string[],
  presetLabels?: Readonly<Record<string, string>>,
): string {
  const matchedPreset = findMatchingPreset(input, presets);
  if (matchedPreset) {
    return matchedPreset;
  }

  if (presetLabels) {
    const matchedByLabel = presets.find(
      (preset) => presetLabels[preset]?.toLowerCase() === input.toLowerCase(),
    );
    if (matchedByLabel) {
      return matchedByLabel;
    }
  }

  return input;
}
