// @vitest-environment happy-dom
import { act, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { startSession } from "../session/startSession";
import { startVoice } from "../voice/session";
import type { Api } from "../types";
import { Collaboration } from "./Collaboration";

vi.mock("../voice/session", () => ({ startVoice: vi.fn() }));
vi.mock("../session/startSession", () => ({ startSession: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("starts manually, updates presence in place and leaves when the room changes", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", async () => Response.json({ ok: true }));
  localStorage.setItem("qubix.token:/realtime", "saved");

  const session = { close: vi.fn(), update: vi.fn(), voiceSeat: vi.fn(), setVoiceId: vi.fn() };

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
    setPresence: vi.fn(),
  };
  const initialPage = { version: "1", blocks: [], modals: {} };

  async function render(room: string, selectedIds: string[] = []) {
    await act(async () => {
      root.render(
        <Collaboration initialPage={initialPage} room={room} api={{ ...api, selectedIds }} />,
      );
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
      initialPage,
    });

    const [, , guest, report, peers] = vi.mocked(startSession).mock.calls[0];

    expect(api.setPresence).toHaveBeenLastCalledWith({ state: "connecting" });
    await act(async () => report("online"));
    expect(api.setPresence).toHaveBeenLastCalledWith({ state: "online", count: 1 });
    await act(async () => peers([{ ...guest, id: 2 }]));
    expect(api.setPresence).toHaveBeenLastCalledWith({ state: "online", count: 2 });
    await act(async () => report("offline"));
    expect(api.setPresence).toHaveBeenLastCalledWith({ state: "offline" });
    await act(async () => report("online"));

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
    expect(api.setPresence).toHaveBeenLastCalledWith(undefined);
    expect(session.close).toHaveBeenCalledTimes(1);
    expect(startSession).toHaveBeenCalledTimes(1);
    expect(host.querySelector("form")).toBeTruthy();
  } finally {
    await act(async () => root.unmount());
  }
});

it("shows voice controls only after the room is online and the server supports voice", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();

  let voice = true;

  vi.stubGlobal("fetch", async () => Response.json({ ok: true, voice }));
  localStorage.setItem("qubix.token:/realtime", "saved");

  const closeEditor = vi.fn();
  const stop = vi.fn(async () => undefined);
  const setMuted = vi.fn();
  const startAudio = vi.fn(async () => undefined);

  vi.mocked(startVoice).mockImplementation(async (_options, _setId, events) => {
    const snapshot = () => ({ joined: true, muted: true, deafened: false, peers: new Map() });

    events.onChange(snapshot());

    return { snapshot, stop, setMuted, startAudio, setDeafened: vi.fn() };
  });

  vi.mocked(startSession).mockImplementation((_api, _options, _guest, report) => {
    report("online");

    return { close: closeEditor, update: vi.fn(), voiceSeat: vi.fn(), setVoiceId: vi.fn() };
  });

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

  try {
    await act(async () => {
      root.render(<Collaboration room="page" api={api} />);
    });

    expect(host.querySelector('[aria-label="Unmute microphone"]')).toBeNull();

    await act(async () => {
      host.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true }));
    });

    expect(host.querySelector('[aria-label="Unmute microphone"]')).toBeNull();
    expect(host.querySelector('[aria-label="Mute sound"]')).toBeNull();

    const button = (label: string) =>
      host.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`);

    await act(async () => button("Join voice chat")!.click());
    expect(button("Join voice chat")).toBeNull();
    expect(button("Unmute microphone")).toBeTruthy();
    expect(startAudio).toHaveBeenCalledOnce();
    expect(setMuted).not.toHaveBeenCalled();
    expect(button("Mute sound")).toBeTruthy();
    await act(async () => button("Leave voice chat")!.click());
    expect(stop).toHaveBeenCalledOnce();
    expect(closeEditor).not.toHaveBeenCalled();
    expect(button("Join voice chat")).toBeTruthy();
    expect(button("Mute sound")).toBeNull();
    expect(button("Unmute microphone")).toBeNull();

    voice = false;
    await act(async () => vi.advanceTimersByTimeAsync(15000));
    expect(host.querySelector('[aria-label="Unmute microphone"]')).toBeNull();

    expect(button("Join voice chat")).toBeNull();

    voice = true;
    await act(async () => vi.advanceTimersByTimeAsync(15000));
    expect(host.querySelector('[aria-label="Unmute microphone"]')).toBeNull();
    expect(button("Join voice chat")).toBeTruthy();
    expect(startSession).toHaveBeenCalled();
  } finally {
    await act(async () => root.unmount());
  }
});

it("joins a public demo once, preserves personal credentials and stays local after leaving", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", async () => Response.json({ ok: true }));
  localStorage.setItem("qubix.token:/realtime", "personal");

  const session = { close: vi.fn(), update: vi.fn(), voiceSeat: vi.fn(), setVoiceId: vi.fn() };

  vi.mocked(startSession).mockClear().mockReturnValue(session);

  const api: Api = {
    getConfig: vi.fn(),
    applyRemote: vi.fn(),
    attach: vi.fn(),
    loadRichText: vi.fn(),
    selectedIds: [],
    overlay: null,
    notify: vi.fn(),
  };
  const host = document.createElement("div");
  const root = createRoot(host);

  try {
    await act(async () =>
      root.render(
        <StrictMode>
          <Collaboration
            room="website"
            api={api}
            autoJoinToken="demo"
            autoJoinFailureMessage="Edit locally"
          />
        </StrictMode>,
      ),
    );
    expect(startSession).toHaveBeenCalledTimes(1);

    const [, options, , report] = vi.mocked(startSession).mock.calls[0];

    expect(options.token).toBe("demo");
    await act(async () => report("online"));
    expect(localStorage.getItem("qubix.token:/realtime")).toBe("personal");
    await act(async () =>
      host.querySelector<HTMLButtonElement>(".qx-actions button:last-child")!.click(),
    );
    expect(session.close).toHaveBeenCalledOnce();
    expect(startSession).toHaveBeenCalledTimes(1);
    expect(host.querySelector("form")).toBeNull();
    await act(async () => host.querySelector<HTMLButtonElement>(".qx-leave")!.click());
    await act(async () => vi.mocked(startSession).mock.calls[1][3]("roomFull"));
    expect(api.notify).toHaveBeenCalledWith("This room is full.");
    expect(host.textContent).toContain("This room is full.");
  } finally {
    await act(async () => root.unmount());
  }
});
