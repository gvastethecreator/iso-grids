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
  const handlePresetClick = (newParams: Partial<GridParams>) => {
    onParamChange(newParams);
  };

  const handleDimensionChange = (axis: "width" | "depth", val: number) => {
    const newDim = Math.round(val);
    const newParams = { ...params, [axis]: newDim };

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

  return (
    <FloatingPanel
      title="Grid Layout"
      icon={<Grid3x3 size={15} />}
      initialPosition={{ x: 24, y: 88 }}
      collapseOnSmallScreens
    >
      <CollapsibleSection icon={<Square size={12} />} label="Dimensions" defaultOpen>
        <div className="mb-4 grid grid-cols-2 gap-2">
          {Object.entries(PRESETS).map(([name, p]) => (
            <button
              key={name}
              type="button"
              onClick={() => handlePresetClick(p)}
              className="tui-btn"
            >
              {name}
            </button>
          ))}
        </div>
        <ControlSlider
          icon={<MoveHorizontal size={12} />}
          label="Width (X)"
          value={params.width}
          onSlideStart={onInteractionStart}
          onChange={(val) => handleDimensionChange("width", val)}
          max={128}
        />
        <ControlSlider
          icon={<MoveVertical size={12} />}
          label="Depth (Y)"
          value={params.depth}
          onSlideStart={onInteractionStart}
          onChange={(val) => handleDimensionChange("depth", val)}
          max={128}
        />
      </CollapsibleSection>

      <CollapsibleSection icon={<Milestone size={12} />} label="Projection" defaultOpen>
        <div className="mb-3 grid grid-cols-3 gap-2">
          {Object.entries(PROJECTION_PRESETS).map(([name, value]) => (
            <button
              key={name}
              type="button"
              onClick={() => handlePresetClick({ projectionAngle: value })}
              className="tui-btn"
              aria-pressed={params.projectionAngle === value}
            >
              {name}
            </button>
          ))}
        </div>
        <ControlSlider
          icon={<Orbit size={12} />}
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
