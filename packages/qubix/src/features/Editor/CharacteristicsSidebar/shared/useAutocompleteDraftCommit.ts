import { type Key, useEffect, useMemo, useRef, useState } from "react";

import { findMatchingPreset } from "./presetUtils";

type UseAutocompleteDraftCommitParams = {
  value?: string;
  onChange: (value: string | undefined) => void;
  normalizeValue?: (value: string) => string;
};

export function useAutocompleteDraftCommit({
  value = "",
  onChange,
  normalizeValue = (nextValue) => nextValue,
}: UseAutocompleteDraftCommitParams) {
  const [draft, setDraft] = useState<string | null>(null);
  const commitTimeoutRef = useRef<number | null>(null);

  const clearScheduledCommit = () => {
    if (commitTimeoutRef.current !== null) {
      window.clearTimeout(commitTimeoutRef.current);
      commitTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearScheduledCommit();
    };
  }, []);

  const clear = () => {
    clearScheduledCommit();
    onChange(undefined);
    setDraft(null);
  };

  const commit = () => {
    const nextValue = normalizeValue((draft ?? value).trim());
    onChange(nextValue === "" ? undefined : nextValue);
    setDraft(null);
  };

  const scheduleCommit = () => {
    clearScheduledCommit();
    // Defer commit until after Autocomplete blur handling completes.
    commitTimeoutRef.current = window.setTimeout(() => {
      commit();
      commitTimeoutRef.current = null;
    }, 0);
  };

  const handleSelectionChange = (key: Key | null) => {
    clearScheduledCommit();

    if (key == null) {
      clear();
      return;
    }

    onChange(String(key));
    setDraft(null);
  };

  return {
    draft,
    setDraft,
    clear,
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
