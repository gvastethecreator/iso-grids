import React from "react";
import { Plus, Minus, RotateCcw } from "lucide-react";

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
}) => {
  return (
    <div className="tui-chrome">
      <button
        type="button"
        onClick={onZoomOut}
        className="tui-btn tui-btn-icon"
        aria-label="Zoom out"
      >
        <Minus size={14} />
      </button>
      <div className="tui-chrome-value">{Math.round(zoom * 100)}%</div>
      <button
        type="button"
        onClick={onZoomIn}
        className="tui-btn tui-btn-icon"
        aria-label="Zoom in"
      >
        <Plus size={14} />
      </button>
      <button
        type="button"
        onClick={onReset}
        className="tui-btn tui-btn-icon"
        aria-label="Reset view"
      >
        <RotateCcw size={14} />
      </button>
    </div>
  );
};
