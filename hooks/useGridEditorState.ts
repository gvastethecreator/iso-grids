import { useCallback, useMemo } from "react";

import { useHistory } from "./useHistory";
import type { GridParams } from "../types";
import {
  DEFAULT_GRID_PARAMS,
  mergeGridParams,
  parseGridState,
  parseGridStateJson,
  sanitizeGridParams,
  type GridStateParseResult,
} from "../utils/gridState";

export function useGridEditorState(initialState: GridParams = DEFAULT_GRID_PARAMS) {
  const {
    state: rawGridParams,
    set,
    setEphemeral,
    saveSnapshot,
    undo,
    redo,
    canUndo,
    canRedo,
    historyState,
  } = useHistory<GridParams>(initialState);

  const gridParams = useMemo(() => sanitizeGridParams(rawGridParams), [rawGridParams]);

  const updateGridParams = useCallback(
    (updates: Partial<GridParams>) => {
      set((previous) => sanitizeGridParams(mergeGridParams(previous, updates)));
    },
    [set],
  );

  const updateGridParamsEphemeral = useCallback(
    (updates: Partial<GridParams>) => {
      setEphemeral((previous) => sanitizeGridParams(mergeGridParams(previous, updates)));
    },
    [setEphemeral],
  );

  const beginInteraction = useCallback(() => {
    saveSnapshot();
  }, [saveSnapshot]);

  const replaceGridState = useCallback(
    (nextState: unknown): GridStateParseResult => {
      const parsed = parseGridState(nextState);
      if (!parsed.success) {
        return parsed;
      }

      saveSnapshot();
      set(parsed.data);
      return parsed;
    },
    [saveSnapshot, set],
  );

  const replaceGridStateFromJson = useCallback(
    (jsonText: string): GridStateParseResult => {
      const parsed = parseGridStateJson(jsonText);
      if (!parsed.success) {
        return parsed;
      }

      saveSnapshot();
      set(parsed.data);
      return parsed;
    },
    [saveSnapshot, set],
  );

  return {
    gridParams,
    rawGridParams,
    updateGridParams,
    updateGridParamsEphemeral,
    replaceGridState,
    replaceGridStateFromJson,
    beginInteraction,
    undo,
    redo,
    canUndo,
    canRedo,
    historyState,
  };
}
