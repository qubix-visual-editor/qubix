import { type Key, useEffect, useMemo, useRef, useState } from "react";

export function findMatchingPreset(value: string, presets: readonly string[]): string | null {
  return presets.find((preset) => preset.toLowerCase() === value.toLowerCase()) ?? null;
}

export function resolvePresetValue(input: string, presets: readonly string[]): string {
  return findMatchingPreset(input, presets) ?? input;
}

export function useDraftCommit({
  value = "",
  onChange,
  normalizeValue = (nextValue) => nextValue,
}: {
  value?: string;
  onChange: (value: string | undefined) => void;
  normalizeValue?: (value: string) => string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const commitTimeoutRef = useRef<number | null>(null);

  const clearScheduledCommit = () => {
    if (commitTimeoutRef.current !== null) {
      window.clearTimeout(commitTimeoutRef.current);
      commitTimeoutRef.current = null;
    }
  };

  const commit = () => {
    const nextValue = normalizeValue((draft ?? value).trim());

    onChange(nextValue === "" ? undefined : nextValue);
    setDraft(null);
  };

  const scheduleCommit = () => {
    clearScheduledCommit();
    commitTimeoutRef.current = window.setTimeout(() => {
      commit();
      commitTimeoutRef.current = null;
    }, 0);
  };

  const handleSelectionChange = (key: Key | null) => {
    clearScheduledCommit();

    if (key == null) {
      onChange(undefined);
      setDraft(null);

      return;
    }

    onChange(String(key));
    setDraft(null);
  };

  useEffect(() => {
    return () => {
      clearScheduledCommit();
    };
  }, []);

  return {
    draft,
    setDraft,
    commit,
    scheduleCommit,
    handleSelectionChange,
  };
}

export function usePresetSelectedKey(
  draft: string | null,
  value: string,
  presets: readonly string[],
): string | null {
  return useMemo(() => {
    if (draft !== null) {
      return null;
    }

    return findMatchingPreset(value, presets);
  }, [draft, presets, value]);
}

export function usePresetInput(
  value: string | undefined,
  presets: readonly string[],
  onChange: (value: string | undefined) => void,
) {
  const ref = useRef<HTMLDivElement>(null);
  const committed = value ?? "";

  const normalize = (text: string) => resolvePresetValue(text, presets);
  const { draft, setDraft, commit, scheduleCommit, handleSelectionChange } = useDraftCommit({
    value: committed,
    onChange,
    normalizeValue: normalize,
  });

  return {
    ref,
    inputValue: draft ?? committed,
    selectedKey: usePresetSelectedKey(draft, committed, presets),
    onInputChange: (input: string) => setDraft(normalize(input)),
    onSelectionChange: handleSelectionChange,
    onBlur: scheduleCommit,
    onKeyDown: (event: { key: string }) => {
      if (event.key === "Enter") commit();
    },
  };
}
