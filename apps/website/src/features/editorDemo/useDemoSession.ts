import { createContext, useCallback, useEffect, useRef, useState } from "react";

import type { WebsitePage } from "./demoPageConfig";

export const LaunchDemoContext = createContext<(() => void) | null>(null);

type DemoSession = { stage: "idle" | "tour" | "ready" } | { stage: "editing"; draft: WebsitePage };

function useTemporaryUploads(editing: boolean) {
  const files = useRef(new Set<string>());

  useEffect(() => {
    if (!editing) return;

    const urls = files.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, [editing]);

  return useCallback(async (file: File) => {
    const url = URL.createObjectURL(file);
    files.current.add(url);
    return url;
  }, []);
}

export function useDemoSession(original: WebsitePage) {
  const [session, setSession] = useState<DemoSession>({ stage: "idle" });
  const editing = session.stage === "editing";
  const uploadFile = useTemporaryUploads(editing);

  const launch = useCallback(() => {
    setSession((current) => {
      if (current.stage === "idle") return { stage: "tour" };
      if (current.stage === "ready") return { stage: "editing", draft: original };

      return current;
    });
  }, [original]);

  const dismissTour = useCallback(() => {
    setSession((current) => (current.stage === "tour" ? { stage: "ready" } : current));
  }, []);

  function changeEditorState(active: boolean) {
    setSession(active ? { stage: "editing", draft: original } : { stage: "ready" });
  }

  function updateDraft(draft: WebsitePage) {
    setSession((current) => (current.stage === "editing" ? { stage: "editing", draft } : current));
  }

  return {
    stage: session.stage,
    page: editing ? session.draft : original,
    editing,
    launch,
    dismissTour,
    changeEditorState,
    updateDraft,
    uploadFile,
  };
}
