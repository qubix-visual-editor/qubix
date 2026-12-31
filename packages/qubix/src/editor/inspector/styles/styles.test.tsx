import { t } from "@qubix-editor/locale";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { getQubixStyle, getStylesForMode } from "../../../integration/qubixStyles";
import { createSchemaFromFields } from "../../../schema/editorFields";
import { qubixStylesSchema } from "../../../validation";
import PropertiesPanel from "../PropertiesPanel";

import {
  stylePatch,
  parseGradient,
  gradientCSS,
  initialGradient,
  splitLayers,
  parseShadow,
  shadowCSS,
} from "./values";

import type { EmbeddedEnvironment } from "../../provider/context";

const env = {
  scope: "styles",
  mode: "desktop",
  resolvedCatalog: [{ type: "box", schema: createSchemaFromFields({}) }],
} as unknown as EmbeddedEnvironment;
const block = {
  type: "box",
  id: "box",
  layout: {},
  props: {},
  styles: { borderTopLeftRadius: [16], borderBottomLeftRadius: [0] },
};

it("respects the allowlist and preserves Mixed until the shared value changes", async () => {
  const patch = vi.fn(() => true);

  const panel = (types?: string[]) => (
    <PropertiesPanel environment={env} block={block} onPatch={patch} styleBlockTypes={types} />
  );
  const view = render(panel([]));

  expect(screen.queryByText(t("styles.styles"))).toBeNull();
  view.rerender(panel());

  const user = userEvent.setup();

  await user.click(screen.getByText(t("styles.styles")));

  const toggle = screen.getByTitle(t("styles.details"));

  await user.click(toggle);
  expect(screen.getByLabelText(t("styles.tl"))).toHaveValue(16);

  await user.click(toggle);
  expect(patch).not.toHaveBeenCalled();

  fireEvent.change(screen.getByPlaceholderText("Mixed"), { target: { value: "8" } });
  expect(patch).toHaveBeenCalledWith({
    styles: expect.objectContaining({
      borderRadius: [8],
      borderTopLeftRadius: undefined,
      borderBottomLeftRadius: undefined,
    }),
  });
});

it("opens the fill menu vertically on a phone even in desktop preview", async () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("pointer: coarse"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));

  try {
    render(<PropertiesPanel environment={env} block={block} onPatch={() => true} showStyles />);

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: t("styles.add") + " · " + t("styles.fill") }),
    );

    const option = await screen.findByText(t("styles.gradient"));

    expect(option.closest("[data-qubix-popover]")).toHaveAttribute("data-placement", "top");
  } finally {
    vi.unstubAllGlobals();
  }
});

it("opens a fill picker and creates a gradient", async () => {
  const patch = vi.fn(() => true);

  render(<PropertiesPanel environment={env} block={block} onPatch={patch} showStyles />);

  const user = userEvent.setup();

  await user.click(
    screen.getByRole("button", { name: t("styles.add") + " · " + t("styles.fill") }),
  );
  await user.click(await screen.findByText(t("styles.gradient")));

  expect(patch).toHaveBeenCalledWith({ styles: { background: [initialGradient] } });
  expect(await screen.findByLabelText(t("styles.angle"))).toHaveValue(180);
});

it("preserves layers, explicit null, zero and per-corner overrides", () => {
  const styles = qubixStylesSchema.parse({
    backgroundColor: ["red"],
    background: [initialGradient],
    backgroundImage: ["a.jpg", null],
    borderRadius: [16],
    borderTopLeftRadius: [0],
    opacity: [0],
  });

  expect(getQubixStyle(getStylesForMode(styles, "desktop"))).toMatchObject({
    backgroundImage: initialGradient + ', url("a.jpg")',
    backgroundSize: "auto, cover",
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 16,
    opacity: 0,
  });

  expect(getQubixStyle(getStylesForMode(styles, "mobile"))).toMatchObject({
    backgroundImage: initialGradient,
    backgroundColor: "red",
  });

  expect(stylePatch(styles, "mobile", { backgroundImage: undefined })).toEqual({
    backgroundImage: ["a.jpg"],
  });
  expect(stylePatch(styles, "mobile", { opacity: null })).toEqual({ opacity: [0, null] });
  expect(stylePatch({}, "mobile", { borderWidth: 1 })).toEqual({ borderWidth: [null, 1] });

  expect(qubixStylesSchema.safeParse({ opacity: [2] }).success).toBe(false);
});

it("round trips stops and multiple shadows with functional colors", () => {
  const gradient =
    "radial-gradient(circle at 25% 80%, #11223300 0%, rgba(0, 0, 0, .3) 50%, #ffffff 100%)";

  expect(gradientCSS(parseGradient(gradient)!)).toBe(gradient);

  const shadows = "0px 4px 12px -1px rgba(0, 0, 0, 0.2), inset 0px 0px 2px 0px #000000";
  const list = splitLayers(shadows);

  expect(list).toHaveLength(2);
  expect(list.map((s) => shadowCSS(parseShadow(s)!)).join(", ")).toBe(shadows);
});

it("keeps individual desktop values when editing multiple blocks on mobile", () => {
  const patch = vi.fn(
    (changes: Parameters<React.ComponentProps<typeof PropertiesPanel>["onPatch"]>[0]) => {
      if (typeof changes !== "function") throw Error("Missing per-block edit");

      for (const n of [10, 20]) {
        expect(changes({ ...block, styles: { borderRadius: [n] } }).styles?.borderRadius).toEqual([
          n,
          8,
        ]);
      }

      return true;
    },
  );

  render(
    <PropertiesPanel
      environment={{ ...env, selectedIds: ["a", "b"], mode: "mobile" }}
      block={block}
      onPatch={patch}
      showStyles
    />,
  );

  fireEvent.change(screen.getByLabelText(t("styles.radius")), { target: { value: "8" } });
  expect(patch).toHaveBeenCalledOnce();
});
