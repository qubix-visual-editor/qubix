import { Chip } from "@heroui/react";

type ParsedAspect = {
  width: number;
  height: number;
  ratioLabel: string;
};

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function parseAspectValue(aspect: string | undefined): ParsedAspect | null {
  if (!aspect) return null;

  const [rawWidth, rawHeight] = aspect.split("x");
  const width = Number(rawWidth);
  const height = Number(rawHeight);

  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }

  const divisor = gcd(width, height);

  return {
    width,
    height,
    ratioLabel: `${width / divisor}:${height / divisor}`,
  };
}

export function ImageAspectDisplay({ aspect }: { aspect: string | undefined }) {
  const parsed = parseAspectValue(aspect);

  if (!parsed) {
    return null;
  }

  return (
    <div>
      <Chip color="accent">
        {parsed.width} × {parsed.height} · {parsed.ratioLabel}
      </Chip>
    </div>
  );
}
