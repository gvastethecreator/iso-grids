import { useCallback, useRef, useState } from "react";

import type { ViewState } from "../types";

const DEFAULT_VIEW_STATE: ViewState = {
  offset: { x: 0, y: 0 },
  zoom: 1,
};

export function useGridView(initialViewState: ViewState = DEFAULT_VIEW_STATE) {
  const viewStateRef = useRef<ViewState>(initialViewState);
  const [currentZoom, setCurrentZoom] = useState(initialViewState.zoom);
  const [viewSyncKey, setViewSyncKey] = useState(0);

  const syncView = useCallback((view: ViewState) => {
    viewStateRef.current = view;
    setCurrentZoom(view.zoom);
    setViewSyncKey((previous) => previous + 1);
  }, []);

  const zoomIn = useCallback(() => {
    const nextZoom = Math.min(viewStateRef.current.zoom * 1.2, 10);
    syncView({ ...viewStateRef.current, zoom: nextZoom });
  }, [syncView]);

  const zoomOut = useCallback(() => {
    const nextZoom = Math.max(viewStateRef.current.zoom / 1.2, 0.1);
    syncView({ ...viewStateRef.current, zoom: nextZoom });
  }, [syncView]);

  const resetView = useCallback(() => {
    syncView(DEFAULT_VIEW_STATE);
  }, [syncView]);

  return {
    currentZoom,
    viewSyncKey,
    viewStateRef,
    handleViewChange: syncView,
    zoomIn,
    zoomOut,
    resetView,
  };
}
