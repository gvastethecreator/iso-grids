import { fireEvent, render, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useKeyboardToolShortcuts } from "../hooks/useKeyboardToolShortcuts";

describe("useKeyboardToolShortcuts", () => {
  const setActiveTool = vi.fn();
  const undo = vi.fn();
  const redo = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mount = () => renderHook(() => useKeyboardToolShortcuts({ setActiveTool, undo, redo }));

  it("cambia de herramienta con V, B y T", () => {
    mount();

    fireEvent.keyDown(window, { key: "b" });
    fireEvent.keyDown(window, { key: "T" });
    fireEvent.keyDown(window, { key: "v" });

    expect(setActiveTool.mock.calls.map(([tool]) => tool)).toEqual(["paint", "text", "select"]);
  });

  it("Ctrl+Z deshace y Ctrl+Shift+Z rehace", () => {
    mount();

    fireEvent.keyDown(window, { key: "z", ctrlKey: true });
    expect(undo).toHaveBeenCalledTimes(1);
    expect(redo).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: "Z", metaKey: true, shiftKey: true });
    expect(redo).toHaveBeenCalledTimes(1);
  });

  it("ignora otras combinaciones con Ctrl o Meta", () => {
    mount();

    fireEvent.keyDown(window, { key: "b", ctrlKey: true });

    expect(setActiveTool).not.toHaveBeenCalled();
  });

  it("no actúa mientras se escribe en un campo de texto", () => {
    mount();
    const { getByLabelText } = render(<input aria-label="Texto" />);

    fireEvent.keyDown(getByLabelText("Texto"), { key: "b" });
    fireEvent.keyDown(getByLabelText("Texto"), { key: "z", ctrlKey: true });

    expect(setActiveTool).not.toHaveBeenCalled();
    expect(undo).not.toHaveBeenCalled();
  });

  it("deja de escuchar al desmontar", () => {
    const { unmount } = mount();
    unmount();

    fireEvent.keyDown(window, { key: "b" });

    expect(setActiveTool).not.toHaveBeenCalled();
  });
});
