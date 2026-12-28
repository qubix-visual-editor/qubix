// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { startVoice } from "../voice/session";
import { useVoice } from "./useVoice";

vi.mock("../voice/session", () => ({ startVoice: vi.fn() }));

afterEach(() => {
  vi.unstubAllGlobals();
});

it("only toggles the microphone after an explicit join", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);

  let muted = true;

  const setMuted = vi.fn(async (next: boolean) => {
    muted = next;
  });

  vi.mocked(startVoice).mockResolvedValue({
    stop: vi.fn(async () => undefined),
    snapshot: () => ({ joined: true, muted, deafened: false, peers: new Map() }),
    setMuted,
    startAudio: vi.fn(async () => undefined),
    setDeafened: vi.fn(),
  });

  const host = document.createElement("div");

  const root = createRoot(host);

  let voice: ReturnType<typeof useVoice>;

  function Probe() {
    voice = useVoice(
      { endpoint: "/realtime", room: "page", token: "project" },
      true,
      vi.fn(),
      vi.fn(),
    );

    return null;
  }

  try {
    await act(async () => root.render(<Probe />));
    await act(async () => voice.toggleMute());
    expect(startVoice).not.toHaveBeenCalled();
    await act(async () => voice.join());
    expect(setMuted).not.toHaveBeenCalled();
    await act(async () => voice.toggleMute());
    expect(startVoice).toHaveBeenCalledTimes(1);
    expect(setMuted).toHaveBeenCalledWith(false);
  } finally {
    await act(async () => root.unmount());
  }
});

it("discards a late join after leave and allows another join", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);

  const root = createRoot(document.createElement("div"));

  let voice: ReturnType<typeof useVoice>;

  function Probe() {
    voice = useVoice(
      { endpoint: "/realtime", room: "page", token: "project" },
      true,
      vi.fn(),
      vi.fn(),
    );

    return null;
  }

  const late = {
    stop: vi.fn(async () => undefined),
    snapshot: () => ({ joined: true, muted: true, deafened: false, peers: new Map() }),
    setMuted: vi.fn(),
    startAudio: vi.fn(async () => undefined),
    setDeafened: vi.fn(),
  };

  let resolve!: (session: typeof late) => void;

  vi.mocked(startVoice)
    .mockClear()
    .mockImplementationOnce(
      () =>
        new Promise<typeof late>((done) => {
          resolve = done;
        }),
    )
    .mockResolvedValueOnce({ ...late, stop: vi.fn() });

  try {
    await act(async () => root.render(<Probe />));
    await act(async () => {
      const joining = voice.join();

      voice.leave();
      resolve(late);
      await joining;
      await voice.join();
    });
    expect(late.stop).toHaveBeenCalledOnce();
    expect(late.setMuted).not.toHaveBeenCalled();
    expect(startVoice).toHaveBeenCalledTimes(2);

    // A terminal disconnect must release the hook, even without an explicit leave.
    vi.mocked(startVoice).mockResolvedValueOnce({ ...late, stop: vi.fn() });
    await act(async () => {
      vi.mocked(startVoice).mock.calls[1][2].onStopped();
      await voice.join();
    });
    expect(startVoice).toHaveBeenCalledTimes(3);
  } finally {
    await act(async () => root.unmount());
  }
});
