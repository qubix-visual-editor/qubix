export function toCamelCase(name: string): string {
  if (!name) return name;

  return name.charAt(0).toLowerCase() + name.slice(1);
}

export function toPascalCase(name: string): string {
  const parts = name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean);

  if (parts.length === 0) return "Block";

  return parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join("");
}

export function toNodeType(blockName: string): string {
  return `doc${blockName}`;
}

export function toDisplayName(blockName: string): string {
  const words = blockName
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .trim()
    .split(/\s+/);

  return words
    .map((word, index) => {
      const lower = word.toLowerCase();

      return index === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
    })
    .join(" ");
}

export function toLayerAbbrev(blockName: string): string {
  const capitals = blockName.match(/[A-Z]/g)?.join("") ?? "";

  if (capitals.length >= 3) {
    return capitals.slice(0, 3);
  }

  const alpha = blockName.replace(/[^a-zA-Z]/g, "").toUpperCase();

  return alpha.slice(0, 3).padEnd(3, "X");
}

export function isValidPascalCase(name: string): boolean {
  return /^[A-Z][a-zA-Z0-9]*$/.test(name);
}

export function isValidPropName(name: string): boolean {
  return /^[a-z][a-zA-Z0-9]*$/.test(name);
}

export function isValidNodeType(name: string): boolean {
  return /^[a-z][a-zA-Z0-9]*$/.test(name);
}
