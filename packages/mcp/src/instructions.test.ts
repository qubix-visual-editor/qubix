import { expect, it } from "vitest";
import { instructions } from "./instructions";

it("tells the agent how to read the catalog, page config and tuple edits", () => {
  expect(instructions).toContain("list_components");
  expect(instructions).toContain("get_page");
  expect(instructions).toContain("get_component");
  expect(instructions).toContain("apply_changes");
  expect(instructions).toContain("{ version, blocks, modals, vars?, pageSettings? }");
  expect(instructions).toContain('["16px"]');
  expect(instructions).toContain('["16px", "8px"]');
  expect(instructions).toContain('["#fff", null]');
  expect(instructions).toContain("Never send a full page");
});
