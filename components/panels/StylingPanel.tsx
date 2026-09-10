import React from "react";
import { Palette, Baseline, Frame, Contrast, LayoutGrid, Expand } from "lucide-react";
import FloatingPanel from "./FloatingPanel";
import { ControlSlider, Toggle } from "../Controls";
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
  const handleBgGridChange = (newValues: Partial<GridParams["backgroundGrid"]>) => {
    onParamChangeEphemeral({ backgroundGrid: { ...params.backgroundGrid, ...newValues } });
  };

  return (
    <FloatingPanel
      title="Styling"
      icon={<Palette size={15} />}
      initialPosition={{ right: 24, y: 236 }}
      collapseOnSmallScreens
    >
      <ControlSlider
        icon={<Baseline size={12} />}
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
        icon={<Frame size={12} />}
        label="Padding"
        value={params.padding}
        onSlideStart={onInteractionStart}
        onChange={(val) => onParamChangeEphemeral({ padding: val })}
        min={0}
        max={200}
        unit="px"
      />
      <ControlSlider
        icon={<Contrast size={12} />}
        label="Halftone"
        value={params.halftoneOpacity}
        onSlideStart={onInteractionStart}
        onChange={(val) => onParamChangeEphemeral({ halftoneOpacity: val })}
        min={0}
        max={1}
        step={0.05}
      />
      <hr className="tui-sep" />

      <Toggle
        icon={<LayoutGrid size={12} />}
        label="Background Grid"
        checked={params.backgroundGrid.enabled}
        onChange={(enabled) => {
          onInteractionStart();
          handleBgGridChange({ enabled });
        }}
      />
      {params.backgroundGrid.enabled && (
        <ControlSlider
          icon={<Expand size={12} />}
          label="Extension"
          value={params.backgroundGrid.extension}
          onSlideStart={onInteractionStart}
          onChange={(extension) => handleBgGridChange({ extension })}
          min={0}
          max={50}
        />
      )}
    </FloatingPanel>
  );
};

export default StylingPanel;
