import { editDeviceValue } from "../../../document/responsive";
import { isDeviceTuple, type DeviceStyles, type QubixStyles } from "../../../validation";

export type Key = keyof DeviceStyles;

export type Edit = Partial<Record<Key, string | number | null | undefined>>;

export function stylePatch(
  current: QubixStyles = {},
  mode: "desktop" | "mobile",
  changes: Edit,
): QubixStyles {
  const result: QubixStyles = {};

  for (const [key, value] of Object.entries(changes)) {
    const stored = current[key as Key];
    const tuple = isDeviceTuple<string | number>(stored) ? stored : undefined;
    // null explicitly disables the mobile slot. undefined restores inheritance.
    const next =
      mode === "mobile" && value === null
        ? tuple?.[0] != null
          ? [tuple[0], null]
          : undefined
        : editDeviceValue<string | number>(tuple, mode, value);

    Object.assign(result, { [key]: next });
  }

  return result;
}

export function splitLayers(css: string) {
  const layers: string[] = [];

  let start = 0,
    depth = 0;

  for (let i = 0; i < css.length; i++) {
    if (css[i] === "(") depth++;

    if (css[i] === ")") depth--;

    if (css[i] === "," && !depth) {
      layers.push(css.slice(start, i).trim());
      start = i + 1;
    }
  }

  return [...layers, css.slice(start).trim()].filter(Boolean);
}

export type Shadow = {
  inset: boolean;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
};

export const initialShadow = "0px 4px 12px 0px #00000033";

export function parseShadow(css: string): Shadow | undefined {
  const match = css.match(
    /^(inset\s+)?(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?(?:\s+([\d.]+)(?:px)?)?(?:\s+(-?[\d.]+)(?:px)?)?\s+(.+)$/,
  );

  if (!match) return;

  const [, inset, x, y, blur, spread, color] = match;

  return {
    inset: !!inset,
    x: +x,
    y: +y,
    blur: Number(blur ?? 0),
    spread: Number(spread ?? 0),
    color,
  };
}

export function shadowCSS(s: Shadow) {
  return `${s.inset ? "inset " : ""}${s.x}px ${s.y}px ${s.blur}px ${s.spread}px ${s.color}`;
}

export const initialGradient = "linear-gradient(180deg, #00000000 0%, #00000099 100%)";

export type Stop = { color: string; position: number };

export type Gradient = { radial: boolean; angle: number; x: number; y: number; stops: Stop[] };

export function parseGradient(css: string): Gradient | undefined {
  const match = css.match(/^(linear|radial)-gradient\((.*)\)$/);

  if (!match) return;

  const radial = match[1] === "radial";
  const parts = splitLayers(match[2]);
  const head = parts[0]?.match(
    radial ? /^(?:circle\s+)?at ([\d.]+)% ([\d.]+)%$/ : /^(-?[\d.]+)deg$/,
  );

  if (head) parts.shift();

  const stops: Stop[] = [];

  for (const part of parts) {
    const stop = part.match(/^(#[\da-f]+|[a-z]+(?:\(.*\))?)(?:\s+([\d.]+)%)?$/i);

    if (!stop) return;

    stops.push({
      color: stop[1],
      position: stop[2] ? +stop[2] : Math.round((100 * stops.length) / (parts.length - 1)),
    });
  }

  if (stops.length < 2) return;

  return {
    radial,
    angle: !radial && head ? +head[1] : 180,
    x: radial && head ? +head[1] : 50,
    y: radial && head ? +head[2] : 50,
    stops,
  };
}

export function gradientCSS(g: Gradient) {
  const head = g.radial
    ? `radial-gradient(circle at ${g.x}% ${g.y}%`
    : `linear-gradient(${g.angle}deg`;

  return head + ", " + g.stops.map((s) => `${s.color} ${s.position}%`).join(", ") + ")";
}

export function colorParts(value: string) {
  const rgba = value.match(/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/i);

  if (rgba)
    return {
      hex:
        "#" +
        rgba
          .slice(1, 4)
          .map((n) => Number(n).toString(16).padStart(2, "0"))
          .join(""),
      alpha: Math.round(Number(rgba[4] ?? 1) * 100),
    };

  const full = value.replace(
    /^#([a-f\d]{3,4})$/i,
    (_, v: string) => "#" + [...v].map((c) => c + c).join(""),
  );

  return /^#[a-f\d]{8}$/i.test(full)
    ? { hex: full.slice(0, 7), alpha: Math.round((parseInt(full.slice(7), 16) * 100) / 255) }
    : { hex: full, alpha: 100 };
}
