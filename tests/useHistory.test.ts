import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useHistory } from "../hooks/useHistory";

describe("useHistory", () => {
  it("set() debe guardar snapshot para undo/redo", () => {
    const { result } = renderHook(() => useHistory(1));

    act(() => {
      result.current.set(2);
      result.current.set(3);
    });

    expect(result.current.state).toBe(3);
    expect(result.current.canUndo).toBe(true);

    act(() => result.current.undo());
    expect(result.current.state).toBe(2);

    act(() => result.current.undo());
    expect(result.current.state).toBe(1);

    act(() => result.current.redo());
    expect(result.current.state).toBe(2);
  });

  it("setEphemeral() no debe contaminar historial sin saveSnapshot()", () => {
    const { result } = renderHook(() => useHistory({ value: 10 }));

    act(() => {
      result.current.setEphemeral({ value: 20 });
      result.current.setEphemeral({ value: 30 });
      result.current.setEphemeral({ value: 40 });
    });

    expect(result.current.state.value).toBe(40);
    expect(result.current.canUndo).toBe(false);
  });

  it("saveSnapshot() + setEphemeral() debe permitir undo a estado previo", () => {
    const { result } = renderHook(() => useHistory({ value: 10 }));

    act(() => {
      result.current.saveSnapshot();
      result.current.setEphemeral({ value: 99 });
    });

    expect(result.current.state.value).toBe(99);
    expect(result.current.canUndo).toBe(true);

    act(() => result.current.undo());
    expect(result.current.state.value).toBe(10);
  });
});
