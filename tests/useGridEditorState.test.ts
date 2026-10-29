import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGridEditorState } from "../hooks/useGridEditorState";
import { DEFAULT_GRID_PARAMS } from "../utils/gridState";

describe("useGridEditorState", () => {
  it("limita los valores fuera de rango y permite deshacer la edición", () => {
    const { result } = renderHook(() => useGridEditorState());

    act(() => result.current.updateGridParams({ width: 9_999 }));
    expect(result.current.gridParams.width).toBe(256);
    expect(result.current.canUndo).toBe(true);

    act(() => result.current.undo());
    expect(result.current.gridParams.width).toBe(DEFAULT_GRID_PARAMS.width);
    expect(result.current.canRedo).toBe(true);
  });

  it("agrupa una interacción continua en un solo paso de historial", () => {
    const { result } = renderHook(() => useGridEditorState());

    act(() => {
      result.current.beginInteraction();
      result.current.updateGridParamsEphemeral({ padding: 10 });
      result.current.updateGridParamsEphemeral({ padding: 20 });
    });
    expect(result.current.gridParams.padding).toBe(20);

    act(() => result.current.undo());
    expect(result.current.gridParams.padding).toBe(DEFAULT_GRID_PARAMS.padding);
    expect(result.current.canUndo).toBe(false);
  });

  it("combina backgroundGrid parcial sin perder los demás campos", () => {
    const { result } = renderHook(() => useGridEditorState());

    act(() => result.current.updateGridParams({ backgroundGrid: { enabled: true } as never }));

    expect(result.current.gridParams.backgroundGrid).toEqual({
      ...DEFAULT_GRID_PARAMS.backgroundGrid,
      enabled: true,
    });
  });

  it("reemplaza el estado con un JSON válido y se puede deshacer", () => {
    const { result } = renderHook(() => useGridEditorState());
    const json = JSON.stringify({ ...DEFAULT_GRID_PARAMS, width: 7, depth: 5 });

    let outcome: ReturnType<typeof result.current.replaceGridStateFromJson> | undefined;
    act(() => {
      outcome = result.current.replaceGridStateFromJson(json);
    });

    expect(outcome?.success).toBe(true);
    expect(result.current.gridParams.width).toBe(7);
    expect(result.current.gridParams.depth).toBe(5);

    act(() => result.current.undo());
    expect(result.current.gridParams.width).toBe(DEFAULT_GRID_PARAMS.width);
  });

  it("conserva el estado y el historial cuando el JSON es inválido", () => {
    const { result } = renderHook(() => useGridEditorState());

    let outcome: ReturnType<typeof result.current.replaceGridStateFromJson> | undefined;
    act(() => {
      outcome = result.current.replaceGridStateFromJson("{ no es json");
    });

    expect(outcome?.success).toBe(false);
    expect(result.current.gridParams).toEqual(DEFAULT_GRID_PARAMS);
    expect(result.current.canUndo).toBe(false);
  });

  it("replaceGridState acepta un objeto válido y se puede deshacer", () => {
    const { result } = renderHook(() => useGridEditorState());

    act(() => {
      result.current.replaceGridState({ ...DEFAULT_GRID_PARAMS, depth: 4 });
    });
    expect(result.current.gridParams.depth).toBe(4);

    act(() => result.current.undo());
    expect(result.current.gridParams.depth).toBe(DEFAULT_GRID_PARAMS.depth);
  });

  it("replaceGridState rechaza un objeto que no cumple el esquema", () => {
    const { result } = renderHook(() => useGridEditorState());

    let outcome: ReturnType<typeof result.current.replaceGridState> | undefined;
    act(() => {
      outcome = result.current.replaceGridState({ width: "ancho" });
    });

    expect(outcome?.success).toBe(false);
    expect(result.current.canUndo).toBe(false);
  });
});
