import { DOMParser } from "linkedom";

export function parser() {
  return new DOMParser() as unknown as globalThis.DOMParser;
}
