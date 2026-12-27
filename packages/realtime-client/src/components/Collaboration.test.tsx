// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { startSession } from "../session/startSession";
import type { Api } from "../types";
import { Collaboration } from "./Collaboration";

vi.mock("../session/startSession", () => ({ startSession: vi.fn() }));

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("starts manually, updates presence in place and leaves when the room changes", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", async () => Response.json({ ok: true }));
  localStorage.setItem("qubix.token:/collaboration", "saved");

  const session = { close: vi.fn(), update: vi.fn() };

  vi.mocked(startSession).mockReturnValue(session);

  const host = document.createElement("div");

  const root = createRoot(host);

  const api: Api = {
    getConfig: vi.fn(),
    applyRemote: vi.fn(),
    attach: vi.fn(),
    loadRichText: vi.fn(),
    selectedIds: [],
    overlay: null,
    notify: vi.fn(),
  };

  async function render(room: string, selectedIds: string[] = []) {
    await act(async () => {
      root.render(<Collaboration room={room} api={{ ...api, selectedIds }} />);
    });
  }

  try {
    await render("first");
    expect(startSession).not.toHaveBeenCalled();

    await act(async () => {
      host.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true }));
    });

    expect(startSession).toHaveBeenCalledTimes(1);
    expect(vi.mocked(startSession).mock.calls[0][1]).toMatchObject({
      token: "saved",
      room: "first",
    });

    await act(async () => host.querySelector<HTMLButtonElement>(".qx-settings")!.click());

    const input = host.querySelector<HTMLInputElement>('input[type="text"]')!;

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;

      setter.call(input, "Alex");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(session.update).toHaveBeenCalledWith(expect.objectContaining({ name: "Alex" }));

    await render("first", ["block"]);
    expect(session.update).toHaveBeenCalledWith(
      expect.objectContaining({ selectedIds: ["block"] }),
    );
    expect(session.close).not.toHaveBeenCalled();

    await render("second");
    expect(session.close).toHaveBeenCalledTimes(1);
    expect(startSession).toHaveBeenCalledTimes(1);
    expect(host.querySelector("form")).toBeTruthy();
  } finally {
    await act(async () => root.unmount());
  }
});
