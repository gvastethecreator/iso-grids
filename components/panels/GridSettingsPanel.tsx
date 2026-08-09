import React from "react";
import { Grid3x3, Square, MoveHorizontal, MoveVertical, Milestone, Orbit } from "lucide-react";
import FloatingPanel from "./FloatingPanel";
import { CollapsibleSection, ControlSlider } from "../Controls";
import type { ColoredCell, GridParams, CellLabel } from "../../types";

const PRESETS: Record<string, Partial<GridParams>> = {
  Small: { width: 10, depth: 10 },
  Medium: { width: 20, depth: 20 },
  Wide: { width: 30, depth: 15 },
  Long: { width: 15, depth: 30 },
};

const PROJECTION_PRESETS: Record<string, number> = {
  Isometric: 50,
  Military: 100,
  Cavalier: 75,
};

interface GridSettingsPanelProps {
  params: GridParams;
  onParamChange: (newParams: Partial<GridParams>) => void;
  onParamChangeEphemeral: (newParams: Partial<GridParams>) => void;
  onInteractionStart: () => void;
}

const GridSettingsPanel: React.FC<GridSettingsPanelProps> = ({
  params,
  onParamChange,
  onParamChangeEphemeral,
  onInteractionStart,
}) => {
  // Helper for buttons (discrete changes use commit immediately)
  const handlePresetClick = (newParams: Partial<GridParams>) => {
    onParamChange(newParams);
  };

  const handleDimensionChange = (axis: "width" | "depth", val: number) => {
    // Clamp logic for dimension reduction
    const newDim = Math.round(val);
    const newParams = { ...params, [axis]: newDim };

    // We need to clamp existing items if grid shrinks
    // Note: For ephemeral updates, we usually just update the value.
    // Complex clamping logic might be heavy for 60fps, but for width/depth it's okay.

    const clampColoredCell = (cell: ColoredCell): ColoredCell => ({
      ...cell,
      x: Math.min(cell.x, (axis === "width" ? newDim : params.width) - 1),
      y: Math.min(cell.y, (axis === "depth" ? newDim : params.depth) - 1),
    });

    const clampLabel = (label: CellLabel): CellLabel => ({
      ...label,
      x: Math.min(label.x, (axis === "width" ? newDim : params.width) - 1),
      y: Math.min(label.y, (axis === "depth" ? newDim : params.depth) - 1),
    });

    const newColoredCells = params.coloredCells.map(clampColoredCell);
    const newLabels = params.labels.map(clampLabel);

    onParamChangeEphemeral({ ...newParams, coloredCells: newColoredCells, labels: newLabels });
  };

  const baseButtonClass =
    "tactile-surface py-2 px-3 rounded text-[10px] font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-100 flex justify-center items-center";
  const toolButtonActive =
    "active text-indigo-400 !border-t-black/20 !border-b-white/10 !bg-zinc-950";

  return (
    <FloatingPanel
      title="Grid Layout"
      icon={<Grid3x3 size={15} />}
      initialPosition={{ x: 24, y: 80 }}
      collapseOnSmallScreens
    >
      <CollapsibleSection
        icon={<Square size={12} className="text-zinc-500" />}
        label="Dimensions"
        defaultOpen
      >
        <div className="grid grid-cols-2 gap-2 mb-4">
          {Object.entries(PRESETS).map(([name, p]) => (
            <button key={name} onClick={() => handlePresetClick(p)} className={baseButtonClass}>
              {name}
            </button>
          ))}
        </div>
        <ControlSlider
          icon={<MoveHorizontal size={12} className="text-zinc-500" />}
          label="Width (X)"
          value={params.width}
          onSlideStart={onInteractionStart}
          onChange={(val) => handleDimensionChange("width", val)}
          max={128}
        />
        <ControlSlider
          icon={<MoveVertical size={12} className="text-zinc-500" />}
          label="Depth (Y)"
          value={params.depth}
          onSlideStart={onInteractionStart}
          onChange={(val) => handleDimensionChange("depth", val)}
          max={128}
        />
      </CollapsibleSection>

      <CollapsibleSection
        icon={<Milestone size={12} className="text-zinc-500" />}
        label="Projection"
        defaultOpen
      >
        <div className="grid grid-cols-3 gap-2 mb-3">
          {Object.entries(PROJECTION_PRESETS).map(([name, value]) => (
            <button
              key={name}
              onClick={() => handlePresetClick({ projectionAngle: value })}
              className={`${baseButtonClass} ${params.projectionAngle === value ? toolButtonActive : ""}`}
            >
              {name}
            </button>
          ))}
        </div>
        <ControlSlider
          icon={<Orbit size={12} className="text-zinc-500" />}
          label="Angle"
          value={params.projectionAngle}
          onSlideStart={onInteractionStart}
          onChange={(val) => onParamChangeEphemeral({ projectionAngle: val })}
          min={10}
          max={100}
          unit="°"
        />
      </CollapsibleSection>
    </FloatingPanel>
  );
};

export default GridSettingsPanel;
