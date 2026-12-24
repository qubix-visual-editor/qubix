import { type ImageAspectValue, isImageAspectValue } from "@/schema";

export { isImageAspectValue };

function extractImageItems(value: unknown): ImageAspectValue[] {
  if (isImageAspectValue(value)) {
    return [value];
  }

  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(isImageAspectValue);
}

export function resolveImageUrl(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (isImageAspectValue(value)) {
    return value.url;
  }

  return "";
}

export function getImageUrlTuple(rawValue: unknown): readonly string[] {
  if (typeof rawValue === "string") {
    return rawValue.length > 0 ? [rawValue] : [];
  }

  if (isImageAspectValue(rawValue)) {
    return rawValue.url.length > 0 ? [rawValue.url] : [];
  }

  if (!Array.isArray(rawValue)) {
    return [];
  }

  if (rawValue.length > 0 && isImageAspectValue(rawValue[0])) {
    return extractImageItems(rawValue)
      .map((item) => item.url)
      .filter((url) => url.length > 0);
  }

  return rawValue.filter((url): url is string => typeof url === "string" && url.length > 0);
}

export function buildImageValueWithAspects(
  urls: readonly string[],
  aspects: readonly (string | null)[],
  currentValue: unknown,
):
  | ImageAspectValue
  | readonly [ImageAspectValue]
  | readonly [ImageAspectValue, ImageAspectValue]
  | undefined {
  if (!aspects.some(Boolean)) {
    return undefined;
  }

  const currentItems = extractImageItems(currentValue);

  if (urls.length === 1) {
    const aspect = aspects[0] ?? currentItems[0]?.aspect;
    return aspect ? { url: urls[0], aspect } : undefined;
  }

  const first = aspects[0] ?? currentItems[0]?.aspect;
  const second = aspects[1] ?? currentItems[1]?.aspect;

  if (first && second) {
    return [
      { url: urls[0], aspect: first },
      { url: urls[1], aspect: second },
    ];
  }

  if (first) {
    return [{ url: urls[0], aspect: first }];
  }

  if (second) {
    if (currentItems[0]?.aspect) {
      return [
        { url: urls[0], aspect: currentItems[0].aspect },
        { url: urls[1], aspect: second },
      ];
    }

    return [{ url: urls[1], aspect: second }];
  }

  return undefined;
}

function getAspectTuple(value: unknown): readonly string[] | undefined {
  if (isImageAspectValue(value)) {
    return value.aspect ? [value.aspect] : undefined;
  }

  const items = extractImageItems(value);
  if (items.length === 0) {
    return undefined;
  }

  const aspects = items.map((item) => item.aspect).filter((aspect): aspect is string => !!aspect);
  return aspects.length > 0 ? aspects : undefined;
}

export function isSameImageAspectState(
  current: unknown,
  next: readonly ImageAspectValue[] | ImageAspectValue,
): boolean {
  const currentAspects = getAspectTuple(current);
  const nextAspects = Array.isArray(next)
    ? next.map((item) => item.aspect).filter((aspect): aspect is string => !!aspect)
    : isImageAspectValue(next) && next.aspect
      ? [next.aspect]
      : [];

  if (!currentAspects || currentAspects.length !== nextAspects.length) {
    return false;
  }

  return nextAspects.every((aspect, index) => currentAspects[index] === aspect);
}
