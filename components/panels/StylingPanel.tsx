import React from "react";
import {
  Palette,
  Baseline,
  Frame,
  PenLine,
  PaintBucket,
  Square,
  LayoutGrid,
  Contrast,
  Expand,
} from "lucide-react";
import FloatingPanel from "./FloatingPanel";
import { ControlSlider, ControlColor, Toggle } from "../Controls";
import type { GridParams } from "../../types";

interface StylingPanelProps {
  params: GridParams;
  onParamChangeEphemeral: (newParams: Partial<GridParams>) => void;
  onInteractionStart: () => void;
}

const StylingPanel: React.FC<StylingPanelProps> = ({
  params,
  onParamChangeEphemeral,
  onInteractionStart,
}) => {
  // Background Grid specific helpers
  const handleBgGridChange = (newValues: Partial<GridParams["backgroundGrid"]>) => {
    onParamChangeEphemeral({ backgroundGrid: { ...params.backgroundGrid, ...newValues } });
  };

  return (
    <FloatingPanel
      title="Styling"
      icon={<Palette size={15} />}
      initialPosition={{ x: 24, bottom: 24 }}
      collapseOnSmallScreens
    >
      <ControlSlider
        icon={<Baseline size={12} className="text-zinc-500" />}
        label="Line Thickness"
        value={params.lineThickness}
        onSlideStart={onInteractionStart}
        onChange={(val) => onParamChangeEphemeral({ lineThickness: val })}
        min={0.1}
        max={10}
        step={0.1}
        unit="px"
      />
      <ControlSlider
        icon={<Frame size={12} className="text-zinc-500" />}
        label="Padding"
        value={params.padding}
        onSlideStart={onInteractionStart}
        onChange={(val) => onParamChangeEphemeral({ padding: val })}
        min={0}
        max={200}
        unit="px"
      />
      <div className="h-px bg-zinc-800 my-3 shadow-[0_1px_0_rgba(255,255,255,0.05)]"></div>

      <ControlColor
        icon={<PenLine size={12} className="text-zinc-500" />}
        label="Line Color"
        value={params.lineColor}
        onInteractionStart={onInteractionStart}
        onChange={(val) => onParamChangeEphemeral({ lineColor: val })}
      />
      <ControlColor
        icon={<PaintBucket size={12} className="text-zinc-500" />}
        label="Fill Color"
        value={params.fillColor}
        onInteractionStart={onInteractionStart}
        onChange={(val) => onParamChangeEphemeral({ fillColor: val })}
      />
      <ControlColor
        icon={<Square size={12} className="text-zinc-500" />}
        label="Background"
        value={params.backgroundColor}
        onInteractionStart={onInteractionStart}
        onChange={(val) => onParamChangeEphemeral({ backgroundColor: val })}
      />

      <div className="h-px bg-zinc-800 my-3 shadow-[0_1px_0_rgba(255,255,255,0.05)]"></div>

      <Toggle
        icon={<LayoutGrid size={12} className="text-zinc-500" />}
        label="Background Grid"
        checked={params.backgroundGrid.enabled}
        onChange={(enabled) => {
          onInteractionStart();
          handleBgGridChange({ enabled });
        }}
      />
      {params.backgroundGrid.enabled && (
        <>
          <ControlSlider
            icon={<Contrast size={12} className="text-zinc-500" />}
            label="Opacity"
            value={params.backgroundGrid.opacity}
            onSlideStart={onInteractionStart}
            onChange={(opacity) => handleBgGridChange({ opacity })}
            min={0}
            max={1}
            step={0.05}
          />
          <ControlSlider
            icon={<Expand size={12} className="text-zinc-500" />}
            label="Extension"
            value={params.backgroundGrid.extension}
            onSlideStart={onInteractionStart}
            onChange={(extension) => handleBgGridChange({ extension })}
            min={0}
            max={50}
          />
        </>
      )}
    </FloatingPanel>
  );
};

export default StylingPanel;
