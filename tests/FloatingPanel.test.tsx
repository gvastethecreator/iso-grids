// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { Settings } from "lucide-react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import FloatingPanel from "../components/panels/FloatingPanel";

describe("FloatingPanel", () => {
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });

    Object.defineProperty(globalThis, "requestAnimationFrame", {
      configurable: true,
      writable: true,
      value: (callback: FrameRequestCallback) => {
        callback(0);
        return 1;
      },
    });

    Object.defineProperty(globalThis, "cancelAnimationFrame", {
      configurable: true,
      writable: true,
      value: vi.fn(),
    });
  });

  it("inicia colapsado en pantallas pequeñas cuando el panel lo solicita", () => {
    vi.mocked(window.matchMedia).mockReturnValue({ matches: true } as MediaQueryList);

    render(
      <FloatingPanel
        title="Panel Compacto"
        icon={<Settings size={14} />}
        initialPosition={{ x: 24, y: 80 }}
        collapseOnSmallScreens
      >
        <input aria-label="Control compacto" />
      </FloatingPanel>,
    );

    expect(
      screen.getByRole("button", { name: /expand panel compacto/i }).getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("expande el panel y mueve el foco al primer control interactivo", () => {
    render(
      <FloatingPanel
        title="Panel Test"
        icon={<Settings size={14} />}
        initialPosition={{ x: 100, y: 100 }}
        isInitiallyOpen={false}
      >
        <input aria-label="Nombre" />
      </FloatingPanel>,
    );

    const toggleButton = screen.getByRole("button", { name: /expand panel test/i });
    const input = screen.getByLabelText("Nombre");

    expect(toggleButton.getAttribute("aria-expanded")).toBe("false");

    toggleButton.focus();
    fireEvent.click(toggleButton);

    expect(toggleButton.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(input);
  });

  it("permite mover el panel con teclado y cerrarlo con escape", () => {
    render(
      <FloatingPanel
        title="Panel Movible"
        icon={<Settings size={14} />}
        initialPosition={{ x: 100, y: 120 }}
      >
        <button type="button">Acción</button>
      </FloatingPanel>,
    );

    const dialog = screen.getByRole("dialog", { name: /panel movible/i });
    const header = screen.getByText("Panel Movible").closest("header");
    const toggleButton = screen.getByRole("button", { name: /collapse panel movible/i });

    expect(header).not.toBeNull();
    if (!header) {
      throw new Error("No se encontró el header del panel");
    }

    Object.defineProperty(dialog, "getBoundingClientRect", {
      configurable: true,
      value: () => ({
        left: 100,
        top: 120,
        right: 380,
        bottom: 260,
        width: 280,
        height: 140,
        x: 100,
        y: 120,
        toJSON: () => ({}),
      }),
    });

    header.focus();
    fireEvent.keyDown(header, { key: "ArrowRight" });

    expect((dialog as HTMLDivElement).style.transform).toContain("translate(112px, 120px)");

    fireEvent.keyDown(header, { key: "Escape" });

    expect(toggleButton.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggleButton);
  });
});
