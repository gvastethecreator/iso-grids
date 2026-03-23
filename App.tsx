import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import type { GridParams, CellLabel, LabelOrientation, ViewState } from "./types";
import IsometricGrid from "./components/IsometricGrid";
import FloatingPanel from "./components/panels/FloatingPanel";
import Header from "./components/Header";
import { ControlColor } from "./components/Controls";
import { ZoomControls } from "./components/ZoomControls";
import { useHistory } from "./hooks/useHistory";
import { Type, Settings, Palette, Orbit } from "lucide-react";
import { isTypingTarget } from "./utils/dom";

// Panels
import GridSettingsPanel from "./components/panels/GridSettingsPanel";
import StylingPanel from "./components/panels/StylingPanel";
import ToolsPanel, { ActiveTool } from "./components/panels/ToolsPanel";
import ExportMenu from "./components/panels/ExportMenu";

const DEFAULT_GRID_PARAMS: GridParams = {
  width: 10,
  depth: 10,
  projectionAngle: 50,
  lineThickness: 1,
  padding: 40,
  lineColor: "#52525b",
  fillColor: "#18181b",
  backgroundColor: "#000000",
  labels: [],
  coloredCells: [],
  backgroundGrid: { enabled: true, opacity: 0.1, extension: 5 },
};

const App: React.FC = () => {
  // --- State Management ---
  const {
    state: rawGridParams,
    set: setGridParams,
    setEphemeral: setGridParamsEphemeral,
    saveSnapshot,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useHistory<GridParams>(DEFAULT_GRID_PARAMS);

  // Defensive Sanitation: Ensure the gridParams object always has complete shape
  // This prevents crashes if partial updates previously corrupted the state
  const gridParams = useMemo(() => {
    return {
      ...DEFAULT_GRID_PARAMS,
      ...rawGridParams,
      // Ensure nested objects/arrays are safe and defined
      labels: rawGridParams?.labels || [],
      coloredCells: rawGridParams?.coloredCells || [],
      backgroundGrid: {
        ...DEFAULT_GRID_PARAMS.backgroundGrid,
        ...rawGridParams?.backgroundGrid,
      },
    };
  }, [rawGridParams]);

  // --- Safe Update Handlers ---
  // These wrappers ensure that Partial updates from children are merged correctly
  // instead of replacing the entire state object in the history hook.

  const handleParamChange = useCallback(
    (updates: Partial<GridParams>) => {
      setGridParams((prev) => ({ ...prev, ...updates }));
    },
    [setGridParams],
  );

  const handleParamChangeEphemeral = useCallback(
    (updates: Partial<GridParams>) => {
      setGridParamsEphemeral((prev) => ({ ...prev, ...updates }));
    },
    [setGridParamsEphemeral],
  );

  const [activeTool, setActiveTool] = useState<ActiveTool>("select");
  const [paintColor, setPaintColor] = useState("#4ade80");
  const [selectedLabelId, setSelectedLabelId] = useState<string | null>(null);

  // Track View State for Zoom UI
  const [currentZoom, setCurrentZoom] = useState(1);
  const [viewSyncKey, setViewSyncKey] = useState(0);
  const viewStateRef = useRef<ViewState>({ offset: { x: 0, y: 0 }, zoom: 1 });

  // --- Refs ---
  const svgGridRef = useRef<SVGSVGElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  // --- Memoized Selections ---
  const selectedLabel = useMemo(
    () => gridParams.labels.find((l) => l.id === selectedLabelId),
    [selectedLabelId, gridParams.labels],
  );

  // --- Keyboard Shortcuts ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;

      const isMeta = e.ctrlKey || e.metaKey;

      if (isMeta && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if (!isMeta) {
        switch (e.key.toLowerCase()) {
          case "v":
            setActiveTool("select");
            break;
          case "b":
            setActiveTool("paint");
            break;
          case "t":
            setActiveTool("text");
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  // --- Handlers ---

  const handleGridInteraction = useCallback(
    (gridX: number, gridY: number, type: "click" | "drag") => {
      if (gridX < 0 || gridX >= gridParams.width || gridY < 0 || gridY >= gridParams.depth) return;

      if (activeTool === "paint") {
        const existingCell = gridParams.coloredCells.find((c) => c.x === gridX && c.y === gridY);
        if (existingCell && existingCell.color === paintColor) return;

        const filtered = gridParams.coloredCells.filter((c) => !(c.x === gridX && c.y === gridY));
        const newCells = [
          ...filtered,
          {
            id: existingCell?.id || Date.now().toString() + Math.random(),
            x: gridX,
            y: gridY,
            color: paintColor,
          },
        ];

        if (type === "click") {
          saveSnapshot();
          handleParamChangeEphemeral({ coloredCells: newCells });
        } else {
          handleParamChangeEphemeral({ coloredCells: newCells });
        }
      } else if (activeTool === "text" && type === "click") {
        saveSnapshot();
        const newLabel: CellLabel = {
          id: Date.now().toString(),
          x: gridX,
          y: gridY,
          text: "Label",
          orientation: "horizontal",
          color: "#e4e4e7",
        };
        handleParamChange({ labels: [...gridParams.labels, newLabel] });
        setSelectedLabelId(newLabel.id);
        setActiveTool("select");
      }
    },
    [
      activeTool,
      gridParams,
      paintColor,
      handleParamChange,
      handleParamChangeEphemeral,
      saveSnapshot,
    ],
  );

  const handleCellDoubleClick = useCallback(
    (id: string) => {
      saveSnapshot();
      handleParamChange({ coloredCells: gridParams.coloredCells.filter((c) => c.id !== id) });
    },
    [gridParams.coloredCells, handleParamChange, saveSnapshot],
  );

  const handleLabelUpdate = useCallback(
    (updatedLabel: Partial<CellLabel> & { id: string }) => {
      handleParamChangeEphemeral({
        labels: gridParams.labels.map((l) =>
          l.id === updatedLabel.id ? { ...l, ...updatedLabel } : l,
        ),
      });
    },
    [gridParams.labels, handleParamChangeEphemeral],
  );

  const handleLabelSnapshot = () => {
    saveSnapshot();
  };

  const handleLabelDoubleClick = useCallback(
    (id: string) => {
      saveSnapshot();
      if (selectedLabelId === id) setSelectedLabelId(null);
      handleParamChange({ labels: gridParams.labels.filter((l) => l.id !== id) });
    },
    [handleParamChange, selectedLabelId, saveSnapshot, gridParams.labels],
  );

  const handleViewChange = useCallback((view: ViewState) => {
    viewStateRef.current = view;
    setCurrentZoom(view.zoom);
    setViewSyncKey((prev) => prev + 1);
  }, []);

  const handleZoomIn = () => {
    if (!viewStateRef.current) return;
    viewStateRef.current.zoom = Math.min(viewStateRef.current.zoom * 1.2, 10);
    handleViewChange({ ...viewStateRef.current });
  };

  const handleZoomOut = () => {
    if (!viewStateRef.current) return;
    viewStateRef.current.zoom = Math.max(viewStateRef.current.zoom / 1.2, 0.1);
    handleViewChange({ ...viewStateRef.current });
  };

  const handleZoomReset = () => {
    viewStateRef.current = { offset: { x: 0, y: 0 }, zoom: 1 };
    handleViewChange({ ...viewStateRef.current });
  };

  // --- Export/Import Logic ---
  const triggerDownload = (href: string, fileName: string) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getSvgString = (): string | null => {
    const svgElement = svgGridRef.current;
    if (!svgElement) return null;
    const clonedSvgElement = svgElement.cloneNode(true) as SVGSVGElement;

    const elementsToRemove = ["#preview-group", "#selection-highlight-group"];
    elementsToRemove.forEach((selector) => {
      const el = clonedSvgElement.querySelector(selector);
      if (el) el.remove();
    });

    const container = gridContainerRef.current?.querySelector("#grid-aspect-container");
    if (!container) return null;

    const width = container.clientWidth;
    const height = container.clientHeight;
    clonedSvgElement.setAttribute("width", width.toString());
    clonedSvgElement.setAttribute("height", height.toString());

    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(clonedSvgElement);
    if (!source.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)) {
      source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    return `<?xml version="1.0" standalone="no"?>\r\n${source}`;
  };

  const handleExport = useCallback(
    (format: "svg" | "png") => {
      const svgString = getSvgString();
      if (!svgString) return;
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);

      if (format === "svg") {
        triggerDownload(url, "isometric-grid.svg");
        URL.revokeObjectURL(url);
      } else if (format === "png") {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const container = gridContainerRef.current?.querySelector("#grid-aspect-container");
          if (!container) {
            URL.revokeObjectURL(url);
            return;
          }
          const width = container.clientWidth;
          const height = container.clientHeight;
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.fillStyle = gridParams.backgroundColor;
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            const pngUrl = canvas.toDataURL("image/png");
            triggerDownload(pngUrl, "isometric-grid.png");
          }
          URL.revokeObjectURL(url);
        };
        img.src = url;
      }
    },
    [gridParams.backgroundColor],
  );

  const handleSaveJson = useCallback(() => {
    const jsonString = JSON.stringify(gridParams, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, "isometric-grid-state.json");
    URL.revokeObjectURL(url);
  }, [gridParams]);

  const handleLoadJson = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const loadedParams = JSON.parse(text);
          if (typeof loadedParams.width === "number" && typeof loadedParams.depth === "number") {
            saveSnapshot();
            const sanitizedParams: GridParams = {
              ...DEFAULT_GRID_PARAMS,
              ...loadedParams,
              labels: Array.isArray(loadedParams.labels)
                ? loadedParams.labels
                : DEFAULT_GRID_PARAMS.labels,
              coloredCells: Array.isArray(loadedParams.coloredCells)
                ? loadedParams.coloredCells
                : DEFAULT_GRID_PARAMS.coloredCells,
              backgroundGrid: {
                ...DEFAULT_GRID_PARAMS.backgroundGrid,
                ...loadedParams.backgroundGrid,
              },
            };
            handleParamChange(sanitizedParams);
          } else {
            alert("Invalid grid state file.");
          }
        } catch (error) {
          alert("Error reading or parsing the file.");
          console.error(error);
        } finally {
          if (jsonInputRef.current) jsonInputRef.current.value = "";
        }
      };
      reader.readAsText(file);
    },
    [handleParamChange, saveSnapshot],
  );

  const baseButtonClass =
    "tactile-surface py-2 px-3 rounded text-[10px] font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-100 flex justify-center items-center";
  const toolButtonActive =
    "active text-indigo-400 !border-t-black/20 !border-b-white/10 !bg-zinc-950";

  return (
    <div className="h-screen w-screen bg-black text-zinc-300 font-sans overflow-hidden selection:bg-indigo-500/30 selection:text-indigo-200 relative">
      <Header />

      {/* Background Vignette */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]"></div>

      <div className="absolute inset-0 z-0">
        <div className="relative w-full h-full flex items-center justify-center">
          <div ref={gridContainerRef} id="grid-aspect-container" className="relative w-full h-full">
            <IsometricGrid
              ref={svgGridRef}
              {...gridParams}
              labels={gridParams.labels}
              coloredCells={gridParams.coloredCells}
              onParamsChange={handleParamChangeEphemeral}
              onCommitParamsChange={handleParamChange}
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
              onInteractionStart={saveSnapshot}
            />
          </div>
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="fixed bottom-6 left-6 z-20">
        <ZoomControls
          zoom={currentZoom}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onReset={handleZoomReset}
        />
      </div>

      {/* Grid Settings Panel */}
      <GridSettingsPanel
        params={gridParams}
        onParamChange={handleParamChange}
        onParamChangeEphemeral={handleParamChangeEphemeral}
        onInteractionStart={saveSnapshot}
      />

      {/* Styling Panel */}
      <StylingPanel
        params={gridParams}
        onParamChangeEphemeral={handleParamChangeEphemeral}
        onInteractionStart={saveSnapshot}
      />

      {/* Tools Panel */}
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

      {/* Selected Label Context Panel */}
      {selectedLabel && (
        <FloatingPanel
          title="Label Options"
          icon={<Settings size={15} />}
          initialPosition={{ right: 24, bottom: 100 }}
          width="260px"
        >
          <div className="mb-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-zinc-400 mb-2">
              <Type size={12} className="text-zinc-500" /> Text Content
            </label>
            <input
              type="text"
              value={selectedLabel.text}
              onFocus={handleLabelSnapshot}
              onChange={(e) => handleLabelUpdate({ id: selectedLabel.id, text: e.target.value })}
              className="w-full bg-black/40 p-2.5 rounded shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] font-sans text-sm text-zinc-200 focus:text-white focus:bg-black/60 outline-none transition border border-white/5 focus:border-indigo-500/50"
            />
          </div>
          <ControlColor
            icon={<Palette size={12} className="text-zinc-500" />}
            label="Text Color"
            value={selectedLabel.color}
            onInteractionStart={handleLabelSnapshot}
            onChange={(val) => handleLabelUpdate({ id: selectedLabel.id, color: val })}
          />
          <div className="mt-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-zinc-400 mb-2">
              <Orbit size={12} className="text-zinc-500" /> Orientation
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["horizontal", "top-x", "top-y"] as LabelOrientation[]).map((o) => (
                <button
                  key={o}
                  onClick={() => {
                    saveSnapshot();
                    handleLabelUpdate({ id: selectedLabel.id, orientation: o });
                  }}
                  className={`${baseButtonClass} capitalize ${selectedLabel.orientation === o ? toolButtonActive : ""}`}
                >
                  {o.replace("top-", "")}
                </button>
              ))}
            </div>
          </div>
        </FloatingPanel>
      )}

      {/* Export Menu */}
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
