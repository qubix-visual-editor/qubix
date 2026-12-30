import { isDeviceTuple, type DeviceTuple } from "@/validation";

export type FlexDirection = "row" | "column";

export type FlexLayoutClass = "row" | "column" | "row-reverse" | "column-reverse";

type FlexPropsRecord = Record<string, unknown>;

function splitDirectionValue(value: string): { direction: FlexDirection; reverse: boolean } {
  const legacyMatch = value.match(/^(row|column)(-reverse)?$/);
  const direction = (legacyMatch?.[1] ?? "column") as FlexDirection;
  const reverse = legacyMatch?.[2] === "-reverse";

  return { direction, reverse };
}

export function resolveRowChildFlex(maxWidth: number | null | undefined): string {
  if (maxWidth != null) {
    return `0 1 ${maxWidth}px`;
  }

  return "1 1 0";
}

export function resolveFlexLayoutClass(direction: string, reverse?: boolean): FlexLayoutClass {
  const { direction: baseDirection, reverse: legacyReverse } = splitDirectionValue(direction);
  const isReverse = reverse ?? legacyReverse;

  return isReverse ? `${baseDirection}-reverse` : baseDirection;
}

function resolveReverseValue(reverse: unknown, index: number, legacyReverse: boolean): boolean {
  if (isDeviceTuple(reverse)) {
    if (reverse.length === 0) {
      return legacyReverse;
    }

    const value = index < reverse.length ? reverse[index] : reverse[0];

    return value === true;
  }

  if (typeof reverse === "boolean") {
    return reverse;
  }

  return legacyReverse;
}

function buildReverseTuple(reverses: boolean[]): DeviceTuple<boolean> | undefined {
  if (!reverses.some(Boolean)) {
    return undefined;
  }

  if (reverses.length === 1) {
    return reverses[0] ? [true] : undefined;
  }

  return [reverses[0], reverses[1] ?? reverses[0]];
}

export function normalizeBoxProps(props: FlexPropsRecord): FlexPropsRecord {
  const { direction, reverse, ...rest } = props;

  if (direction === undefined) {
    return props;
  }

  if (isDeviceTuple(direction)) {
    const normalizedDirections: FlexDirection[] = [];
    const normalizedReverses: boolean[] = [];

    for (let index = 0; index < direction.length; index++) {
      const split = splitDirectionValue(String(direction[index]));

      normalizedDirections.push(split.direction);
      normalizedReverses.push(resolveReverseValue(reverse, index, split.reverse));
    }

    const normalizedDirection =
      normalizedDirections.length === 1
        ? ([normalizedDirections[0]] as DeviceTuple<FlexDirection>)
        : ([
            normalizedDirections[0],
            normalizedDirections[1] ?? normalizedDirections[0],
          ] as DeviceTuple<FlexDirection>);
    const normalizedReverse = buildReverseTuple(normalizedReverses);

    return {
      ...rest,
      direction: normalizedDirection,
      ...(normalizedReverse !== undefined ? { reverse: normalizedReverse } : {}),
    };
  }

  if (typeof direction !== "string") {
    return props;
  }

  const split = splitDirectionValue(direction);
  const normalizedReverse = resolveReverseValue(reverse, 0, split.reverse);

  return {
    ...rest,
    direction: [split.direction],
    ...(normalizedReverse ? { reverse: [true] } : {}),
  };
}
