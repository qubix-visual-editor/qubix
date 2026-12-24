type SchemaShape = Record<string, unknown>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getSchemaDef(schema: Record<string, unknown>): Record<string, unknown> | undefined {
  if (isRecord(schema._zod) && isRecord(schema._zod.def)) {
    return schema._zod.def;
  }

  if (isRecord(schema.def)) {
    return schema.def;
  }

  if (isRecord(schema._def)) {
    return schema._def;
  }

  return undefined;
}

/** Outer Zod wrapper is `optional` — clear deletes the prop instead of resetting. */
export function isZodOptionalSchema(schema: unknown): boolean {
  if (!isRecord(schema)) return true;
  return getSchemaDef(schema)?.type === "optional";
}

function resolveShape(shape: unknown): SchemaShape | undefined {
  const value = typeof shape === "function" ? (shape as () => unknown)() : shape;
  return isRecord(value) ? value : undefined;
}

export function getSchemaShape(schema: unknown): SchemaShape {
  if (!isRecord(schema)) return {};

  const directShape = resolveShape(schema.shape);
  if (directShape) return directShape;

  const zodDef = isRecord(schema._zod) && isRecord(schema._zod.def) ? schema._zod.def : undefined;
  const zodDefShape = resolveShape(zodDef?.shape);
  if (zodDefShape) return zodDefShape;

  const defShape = isRecord(schema.def) ? resolveShape(schema.def.shape) : undefined;
  if (defShape) return defShape;

  const legacyDefShape = isRecord(schema._def) ? resolveShape(schema._def.shape) : undefined;
  if (legacyDefShape) return legacyDefShape;

  const innerSchema = getSchemaDef(schema)?.innerType;
  return innerSchema ? getSchemaShape(innerSchema) : {};
}

export function getObjectShape(schema: unknown): SchemaShape | undefined {
  const shape = getSchemaShape(schema);
  return Object.keys(shape).length > 0 ? shape : undefined;
}

export function getArrayElementSchema(schema: unknown): unknown | undefined {
  if (!isRecord(schema)) return undefined;

  if ("element" in schema && schema.element) {
    return schema.element;
  }

  const zodDef = isRecord(schema._zod) && isRecord(schema._zod.def) ? schema._zod.def : undefined;
  if (zodDef?.element) {
    return zodDef.element;
  }

  if (isRecord(schema.def) && schema.def.element) {
    return schema.def.element;
  }

  if (isRecord(schema._def) && schema._def.element) {
    return schema._def.element;
  }

  const innerSchema = getSchemaDef(schema)?.innerType;
  return innerSchema ? getArrayElementSchema(innerSchema) : undefined;
}
