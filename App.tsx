import React, { useCallback, useMemo, useRef, useState } from "react";
import { Type, Settings, Palette, Orbit } from "lucide-react";

import { ControlColor } from "./components/Controls";
import Header from "./components/Header";
import IsometricGrid from "./components/IsometricGrid";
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

const scheduleObjectUrlRevoke = (url: string) => {
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
};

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

  const svgGridRef = useRef<SVGSVGElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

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
          color: "#e4e4e7",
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

  const triggerDownload = useCallback((href: string, fileName: string) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
  }, []);

  const getSvgString = useCallback((): string | null => {
    const svgElement = svgGridRef.current;
    if (!svgElement) {
      return null;
    }

    const clonedSvgElement = svgElement.cloneNode(true) as SVGSVGElement;
    for (const selector of ["#preview-group", "#selection-highlight-group"]) {
      clonedSvgElement.querySelector(selector)?.remove();
    }

    const container = gridContainerRef.current;
    if (!container) {
      return null;
    }

    clonedSvgElement.setAttribute("width", container.clientWidth.toString());
    clonedSvgElement.setAttribute("height", container.clientHeight.toString());

    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(clonedSvgElement);

    if (!source.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)) {
      source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    return `<?xml version="1.0" standalone="no"?>\r\n${source}`;
  }, []);

  const handleExport = useCallback(
    (format: "svg" | "png") => {
      const svgString = getSvgString();
      if (!svgString) {
        return;
      }

      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);

      if (format === "svg") {
        triggerDownload(url, "isometric-grid.svg");
        scheduleObjectUrlRevoke(url);
        return;
      }

      const image = new Image();
      image.onload = () => {
        const container = gridContainerRef.current;
        if (!container) {
          URL.revokeObjectURL(url);
          return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;

        const context = canvas.getContext("2d");
        if (context) {
          context.fillStyle = gridParams.backgroundColor;
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          triggerDownload(canvas.toDataURL("image/png"), "isometric-grid.png");
        }

        URL.revokeObjectURL(url);
      };

      image.src = url;
    },
    [getSvgString, gridParams.backgroundColor, triggerDownload],
  );

  const handleSaveJson = useCallback(() => {
    const json = JSON.stringify(gridParams, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, "isometric-grid-state.json");
    scheduleObjectUrlRevoke(url);
  }, [gridParams, triggerDownload]);

  const handleLoadJson = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }

      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        try {
          const text = typeof loadEvent.target?.result === "string" ? loadEvent.target.result : "";
          const parseResult = replaceGridStateFromJson(text);

          if (!parseResult.success) {
            alert(`${parseResult.message}\n\n${parseResult.issues.join("\n")}`);
          }
        } finally {
          if (jsonInputRef.current) {
            jsonInputRef.current.value = "";
          }
        }
      };

      reader.readAsText(file);
    },
    [replaceGridStateFromJson],
  );

  const baseButtonClass =
    "tactile-surface py-2 px-3 rounded text-[10px] font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-100 flex justify-center items-center";
  const toolButtonActive =
    "active text-indigo-400 !border-t-black/20 !border-b-white/10 !bg-zinc-950";

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black font-sans text-zinc-300 selection:bg-indigo-500/30 selection:text-indigo-200">
      <Header />

      <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]"></div>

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

      <div className="fixed bottom-6 left-6 z-20">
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
          initialPosition={{ right: 24, bottom: 100 }}
          width="260px"
        >
          <div className="mb-4">
            <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-zinc-400">
              <Type size={12} className="text-zinc-500" /> Text Content
            </label>
            <input
              type="text"
              value={selectedLabel.text}
              onFocus={handleLabelSnapshot}
              onChange={(event) =>
                handleLabelUpdate({ id: selectedLabel.id, text: event.target.value })
              }
              className="w-full rounded border border-white/5 bg-black/40 p-2.5 font-sans text-sm text-zinc-200 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] outline-none transition focus:border-indigo-500/50 focus:bg-black/60 focus:text-white"
            />
          </div>

          <ControlColor
            icon={<Palette size={12} className="text-zinc-500" />}
            label="Text Color"
            value={selectedLabel.color}
            onInteractionStart={handleLabelSnapshot}
            onChange={(value) => handleLabelUpdate({ id: selectedLabel.id, color: value })}
          />

          <div className="mt-4">
            <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-zinc-400">
              <Orbit size={12} className="text-zinc-500" /> Orientation
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["horizontal", "top-x", "top-y"] as LabelOrientation[]).map((orientation) => (
                <button
                  key={orientation}
                  onClick={() => {
                    beginInteraction();
                    handleLabelUpdate({ id: selectedLabel.id, orientation });
                  }}
                  className={`${baseButtonClass} capitalize ${selectedLabel.orientation === orientation ? toolButtonActive : ""}`}
                >
                  {orientation.replace("top-", "")}
                </button>
              ))}
            </div>
          </div>
        </FloatingPanel>
      )}

      <ExportMenu
        onExport={handleExport}
        onSaveJson={handleSaveJson}
        onLoadJson={handleLoadJson}
        fileInputRef={jsonInputRef}
      />
    </div>
  );
};

export default App;
