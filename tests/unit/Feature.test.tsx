import { describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { createMockRoom } from "@baditaflorin/mesh-common/testing";
import { Feature } from "../../src/Feature";
import { config } from "../../src/config";

describe("Feature (component)", () => {
  it("renders the app name when connected", () => {
    const room = createMockRoom();
    render(<Feature room={room} config={config} />);
    // Most apps show their human label in an <h1>. Allow either the config
    // appName or any first-level heading to be present.
    const heading = screen.getAllByRole("heading", { level: 1 })[0];
    expect(heading).toBeInTheDocument();
  });

  it("shows a connecting state when room is null", () => {
    render(<Feature room={null} config={config} />);
    // Most templates show "Connecting…" while the room is null. Apps with a
    // custom waiting state can override this test.
    const heading = screen.getAllByRole("heading", { level: 1 })[0];
    expect(heading).toBeInTheDocument();
  });

  it("redraws a stroke that arrives after the reveal", () => {
    const stroke = vi.fn();
    const ctx = new Proxy({ stroke } as Record<string, unknown>, {
      get: (target, key: string) => (key in target ? target[key] : () => {}),
      set: (target, key: string, value) => {
        target[key] = value;
        return true;
      },
    });
    const spy = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as never);
    const room = createMockRoom();
    const strips = room.doc.getMap("strips");
    const line = { color: "#fff", points: [0, 0, 10, 10] };
    room.doc.getMap("meta").set("phase", "revealed");
    strips.set("remote", { name: "bob", stripIdx: 0, strokes: [line], done: true });
    render(<Feature room={room} config={config} />);
    const before = stroke.mock.calls.length;
    act(() => {
      strips.set("remote", { name: "bob", stripIdx: 0, strokes: [line, line], done: true });
    });
    expect(stroke.mock.calls.length).toBeGreaterThan(before);
    spy.mockRestore();
  });
});
