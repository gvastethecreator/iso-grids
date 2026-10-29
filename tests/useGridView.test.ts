import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGridView } from "../hooks/useGridView";

describe("useGridView", () => {
  it("acerca y aleja con un paso de 1.2", () => {
    const { result } = renderHook(() => useGridView());

    act(() => result.current.zoomIn());
    expect(result.current.currentZoom).toBeCloseTo(1.2);

    act(() => result.current.zoomOut());
    expect(result.current.currentZoom).toBeCloseTo(1);
  });

  it("limita el zoom entre 0.1 y 10", () => {
    const { result } = renderHook(() => useGridView({ offset: { x: 0, y: 0 }, zoom: 9.5 }));

    act(() => result.current.zoomIn());
    expect(result.current.currentZoom).toBe(10);

    act(() => result.current.handleViewChange({ offset: { x: 0, y: 0 }, zoom: 0.11 }));
    act(() => result.current.zoomOut());
    expect(result.current.currentZoom).toBe(0.1);
  });

  it("conserva el desplazamiento al hacer zoom y lo borra al restablecer", () => {
    const { result } = renderHook(() => useGridView());

    act(() => result.current.handleViewChange({ offset: { x: 40, y: -20 }, zoom: 2 }));
    act(() => result.current.zoomIn());
    expect(result.current.viewStateRef.current.offset).toEqual({ x: 40, y: -20 });

    act(() => result.current.resetView());
    expect(result.current.viewStateRef.current).toEqual({ offset: { x: 0, y: 0 }, zoom: 1 });
    expect(result.current.currentZoom).toBe(1);
  });

  it("incrementa viewSyncKey en cada cambio de vista", () => {
    const { result } = renderHook(() => useGridView());
    const initialKey = result.current.viewSyncKey;

    act(() => result.current.zoomIn());
    act(() => result.current.resetView());

    expect(result.current.viewSyncKey).toBe(initialKey + 2);
  });
});
