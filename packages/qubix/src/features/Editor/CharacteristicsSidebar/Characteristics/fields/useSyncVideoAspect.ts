import { useEffect, useRef } from "react";

import { loadVideoAspect } from "../../shared/loadVideoAspect";
import { type SetPropOptions } from "../types";

import {
  buildImageValueWithAspects,
  getImageUrlTuple,
  isSameImageAspectState,
} from "./imageValueHelpers";

type UseSyncVideoAspectParams = {
  enabled?: boolean;
  responsive?: boolean;
  imageKey: string;
  rawImageValue: unknown;
  setProp: (key: string, value: unknown, options?: SetPropOptions) => void;
};

export type MediaKind = "image" | "video";

export function resolveMediaKind(accept?: string[]): MediaKind | null {
  if (!accept || accept.length === 0) {
    return null;
  }

  const normalized = accept.map((item) => item.trim().toLowerCase()).filter(Boolean);
  if (normalized.length === 0) {
    return null;
  }

  if (normalized.every((item) => item.startsWith("image/"))) {
    return "image";
  }

  if (normalized.every((item) => item.startsWith("video/"))) {
    return "video";
  }

  return null;
}

export function useSyncVideoAspect({
  enabled,
  responsive,
  imageKey,
  rawImageValue,
  setProp,
}: UseSyncVideoAspectParams) {
  const syncRequestId = useRef(0);
  const setPropRef = useRef(setProp);
  const rawImageValueRef = useRef(rawImageValue);

  useEffect(() => {
    setPropRef.current = setProp;
    rawImageValueRef.current = rawImageValue;
  }, [setProp, rawImageValue]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const urls = getImageUrlTuple(rawImageValue);

    if (urls.length === 0) {
      return;
    }

    const requestId = ++syncRequestId.current;
    const controller = new AbortController();

    Promise.all(urls.map((url) => loadVideoAspect(url, controller.signal).catch(() => null))).then(
      (aspects) => {
        if (requestId !== syncRequestId.current) {
          return;
        }

        const currentValue = rawImageValueRef.current;
        const nextValue = buildImageValueWithAspects(urls, aspects, currentValue);

        if (!nextValue || isSameImageAspectState(currentValue, nextValue)) {
          return;
        }

        setPropRef.current(imageKey, nextValue, { responsive });
      },
    );

    return () => {
      controller.abort();
    };
  }, [enabled, responsive, imageKey, rawImageValue]);
}
