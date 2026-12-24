import { useEffect, useRef } from "react";

import { loadImageAspect } from "../../shared/loadImageAspect";

import { type SetPropOptions } from "../types";

import {
  buildImageValueWithAspects,
  getImageUrlTuple,
  isSameImageAspectState,
} from "./imageValueHelpers";

type UseSyncImageAspectParams = {
  trackAspect?: boolean;
  responsive?: boolean;
  imageKey: string;
  rawImageValue: unknown;
  setProp: (key: string, value: unknown, options?: SetPropOptions) => void;
};

export function useSyncImageAspect({
  trackAspect,
  responsive,
  imageKey,
  rawImageValue,
  setProp,
}: UseSyncImageAspectParams) {
  const syncRequestId = useRef(0);
  const setPropRef = useRef(setProp);
  const rawImageValueRef = useRef(rawImageValue);

  useEffect(() => {
    setPropRef.current = setProp;
    rawImageValueRef.current = rawImageValue;
  }, [setProp, rawImageValue]);

  useEffect(() => {
    if (!trackAspect) return;

    const urls = getImageUrlTuple(rawImageValue);
    if (urls.length === 0) return;

    const requestId = ++syncRequestId.current;

    Promise.all(urls.map((url) => loadImageAspect(url).catch(() => null))).then((aspects) => {
      if (requestId !== syncRequestId.current) return;

      const currentValue = rawImageValueRef.current;
      const nextValue = buildImageValueWithAspects(urls, aspects, currentValue);
      if (!nextValue || isSameImageAspectState(currentValue, nextValue)) return;

      setPropRef.current(imageKey, nextValue, { responsive });
    });
  }, [trackAspect, responsive, imageKey, rawImageValue]);
}
