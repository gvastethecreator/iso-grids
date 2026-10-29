import React, { useCallback, useMemo, useRef, useState } from "react";
import { Type, Settings, Palette, Orbit } from "lucide-react";

import { ControlColor } from "./components/Controls";
import Header from "./components/Header";
import IsometricGrid from "./components/IsometricGrid";
import Notice from "./components/Notice";
import ExportMenu from "./components/panels/ExportMenu";
import FloatingPanel from "./components/panels/FloatingPanel";
import GridSettingsPanel from "./components/panels/GridSettingsPanel";
import StylingPanel from "./components/panels/StylingPanel";
import ToolsPanel, { ActiveTool } from "./components/panels/ToolsPanel";
import { ZoomControls } from "./components/ZoomControls";
import { useGridEditorState } from "./hooks/useGridEditorState";
import { useGridView } from "./hooks/useGridView";
import { useKeyboardToolShortcuts } from "./hooks/useKeyboardToolShortcuts";
import type { CellLabel, LabelOrientation } from "./types";
import {
  exportGridImage,
  formatImportError,
  importGridJsonFile,
  saveGridJson,
  type ExportFormat,
} from "./utils/gridIO";

const App: React.FC = () => {
  const {
    gridParams,
    updateGridParams,
    updateGridParamsEphemeral,
    replaceGridStateFromJson,
    beginInteraction,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useGridEditorState();

  const { currentZoom, viewSyncKey, viewStateRef, handleViewChange, zoomIn, zoomOut, resetView } =
    useGridView();

  const [activeTool, setActiveTool] = useState<ActiveTool>("select");
  const [paintColor, setPaintColor] = useState("#4ade80");
  const [selectedLabelId, setSelectedLabelId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const svgGridRef = useRef<SVGSVGElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);

  useKeyboardToolShortcuts({ setActiveTool, undo, redo });

  const selectedLabel = useMemo(
    () => gridParams.labels.find((label) => label.id === selectedLabelId),
    [gridParams.labels, selectedLabelId],
  );

  const handleGridInteraction = useCallback(
    (gridX: number, gridY: number, type: "click" | "drag") => {
      if (gridX < 0 || gridX >= gridParams.width || gridY < 0 || gridY >= gridParams.depth) {
        return;
      }

      if (activeTool === "paint") {
        const existingCell = gridParams.coloredCells.find(
          (cell) => cell.x === gridX && cell.y === gridY,
        );

        if (existingCell && existingCell.color === paintColor) {
          return;
        }

        const filteredCells = gridParams.coloredCells.filter(
          (cell) => !(cell.x === gridX && cell.y === gridY),
        );

        const nextCells = [
          ...filteredCells,
          {
            id: existingCell?.id ?? `${Date.now()}-${Math.random()}`,
            x: gridX,
            y: gridY,
            color: paintColor,
          },
        ];

        if (type === "click") {
          beginInteraction();
        }

        updateGridParamsEphemeral({ coloredCells: nextCells });
        return;
      }

      if (activeTool === "text" && type === "click") {
        beginInteraction();

        const nextLabel: CellLabel = {
          id: Date.now().toString(),
          x: gridX,
          y: gridY,
          text: "Label",
          orientation: "horizontal",
          color:
            getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() ||
            "#bbbbbb",
        };

        updateGridParams({ labels: [...gridParams.labels, nextLabel] });
        setSelectedLabelId(nextLabel.id);
        setActiveTool("select");
      }
    },
    [
      activeTool,
      beginInteraction,
      gridParams.coloredCells,
      gridParams.depth,
      gridParams.labels,
      gridParams.width,
      paintColor,
      updateGridParams,
      updateGridParamsEphemeral,
    ],
  );

  const handleCellDoubleClick = useCallback(
    (id: string) => {
      beginInteraction();
      updateGridParams({
        coloredCells: gridParams.coloredCells.filter((cell) => cell.id !== id),
      });
    },
    [beginInteraction, gridParams.coloredCells, updateGridParams],
  );

  const handleLabelUpdate = useCallback(
    (updatedLabel: Partial<CellLabel> & { id: string }) => {
      updateGridParamsEphemeral({
        labels: gridParams.labels.map((label) =>
          label.id === updatedLabel.id ? { ...label, ...updatedLabel } : label,
        ),
      });
    },
    [gridParams.labels, updateGridParamsEphemeral],
  );

  const handleLabelSnapshot = useCallback(() => {
    beginInteraction();
  }, [beginInteraction]);

  const handleLabelDoubleClick = useCallback(
    (id: string) => {
      beginInteraction();

      if (selectedLabelId === id) {
        setSelectedLabelId(null);
      }

      updateGridParams({
        labels: gridParams.labels.filter((label) => label.id !== id),
      });
    },
    [beginInteraction, gridParams.labels, selectedLabelId, updateGridParams],
  );

  const handleExport = useCallback((format: ExportFormat) => {
    exportGridImage(svgGridRef.current, gridContainerRef.current, format);
  }, []);

  const handleSaveJson = useCallback(() => {
    saveGridJson(gridParams);
  }, [gridParams]);

  const handleLoadJson = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const input = event.target;
      const file = input.files?.[0];
      if (!file) {
        return;
      }

      try {
        const result = await importGridJsonFile(file, replaceGridStateFromJson);
        setNotice(result.success ? null : formatImportError(result));
      } finally {
        input.value = "";
      }
    },
    [replaceGridStateFromJson],
  );

  return (
    <div className="app-shell relative h-screen w-screen overflow-hidden">
      <Header />

      {notice && <Notice message={notice} onDismiss={() => setNotice(null)} />}

      <div className="absolute inset-0 z-0">
        <div className="relative flex h-full w-full items-center justify-center">
          <div ref={gridContainerRef} id="grid-aspect-container" className="relative h-full w-full">
            <IsometricGrid
              ref={svgGridRef}
              {...gridParams}
              labels={gridParams.labels}
              coloredCells={gridParams.coloredCells}
              onParamsChange={updateGridParamsEphemeral}
              onCommitParamsChange={updateGridParams}
              activeTool={activeTool}
              paintColor={paintColor}
              onGridInteraction={handleGridInteraction}
              onCellDoubleClick={handleCellDoubleClick}
              onLabelUpdate={handleLabelUpdate}
              onLabelDoubleClick={handleLabelDoubleClick}
              selectedLabelId={selectedLabelId}
              onLabelSelect={setSelectedLabelId}
              viewStateRefExternal={viewStateRef}
              viewSyncKey={viewSyncKey}
              onViewChange={handleViewChange}
              onInteractionStart={beginInteraction}
            />
          </div>
        </div>
      </div>

      <div className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2">
        <ZoomControls
          zoom={currentZoom}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onReset={resetView}
        />
      </div>

      <GridSettingsPanel
        params={gridParams}
        onParamChange={updateGridParams}
        onParamChangeEphemeral={updateGridParamsEphemeral}
        onInteractionStart={beginInteraction}
      />

      <StylingPanel
        params={gridParams}
        onParamChangeEphemeral={updateGridParamsEphemeral}
        onInteractionStart={beginInteraction}
      />

      <ToolsPanel
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        paintColor={paintColor}
        setPaintColor={setPaintColor}
        undo={undo}
        redo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      {selectedLabel && (
        <FloatingPanel
          title="Label Options"
          icon={<Settings size={15} />}
          initialPosition={{ right: 24, bottom: 88 }}
          width="260px"
        >
          <div className="tui-field">
            <label className="tui-label mb-2">
              <Type size={12} className="tui-icon" /> Text Content
            </label>
            <input
              type="text"
              value={selectedLabel.text}
              onFocus={handleLabelSnapshot}
              onChange={(event) =>
                handleLabelUpdate({ id: selectedLabel.id, text: event.target.value })
              }
              className="tui-input"
            />
          </div>

          <ControlColor
            icon={<Palette size={12} />}
            label="Text Color"
            value={selectedLabel.color}
            onInteractionStart={handleLabelSnapshot}
            onChange={(value) => handleLabelUpdate({ id: selectedLabel.id, color: value })}
          />

          <div className="mt-4">
            <label className="tui-label mb-2">
              <Orbit size={12} className="tui-icon" /> Orientation
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["horizontal", "top-x", "top-y"] as LabelOrientation[]).map((orientation) => (
                <button
                  key={orientation}
                  type="button"
                  onClick={() => {
                    beginInteraction();
                    handleLabelUpdate({ id: selectedLabel.id, orientation });
                  }}
                  className="tui-btn capitalize"
                  aria-pressed={selectedLabel.orientation === orientation}
                >
                  {orientation.replace("top-", "")}
                </button>
              ))}
            </div>
          </div>
        </FloatingPanel>
      )}

      <ExportMenu onExport={handleExport} onSaveJson={handleSaveJson} onLoadJson={handleLoadJson} />
    </div>
  );
};

export default App;
