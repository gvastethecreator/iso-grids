import React from "react";
import { Wand2, Undo2, Redo2, Move, Paintbrush, Type } from "lucide-react";
import FloatingPanel from "./FloatingPanel";

export type ActiveTool = "select" | "paint" | "text";

interface ToolsPanelProps {
  activeTool: ActiveTool;
  setActiveTool: (tool: ActiveTool) => void;
  paintColor: string;
  setPaintColor: (color: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const ToolsPanel: React.FC<ToolsPanelProps> = ({
  activeTool,
  setActiveTool,
  paintColor,
  setPaintColor,
  undo,
  redo,
  canUndo,
  canRedo,
}) => {
  return (
    <FloatingPanel
      title="Tools"
      icon={<Wand2 size={15} />}
      width="280px"
      initialPosition={{ right: 24, y: 24 }}
      collapseOnSmallScreens
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="tui-btn tui-btn-icon"
          >
            <Undo2 size={18} />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            className="tui-btn tui-btn-icon"
          >
            <Redo2 size={18} />
          </button>
        </div>
        <hr className="tui-sep" />
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTool("select")}
            title="Move and pan (V)"
            aria-label="Select tool"
            aria-pressed={activeTool === "select"}
            className="tui-btn tui-btn-icon"
          >
            <Move size={18} />
          </button>
          <button
            type="button"
            onClick={() => setActiveTool("paint")}
            title="Paint cells (B)"
            aria-label="Paint tool"
            aria-pressed={activeTool === "paint"}
            className="tui-btn tui-btn-icon"
          >
            <Paintbrush size={18} />
          </button>
          <button
            type="button"
            onClick={() => setActiveTool("text")}
            title="Add text (T)"
            aria-label="Text tool"
            aria-pressed={activeTool === "text"}
            className="tui-btn tui-btn-icon"
          >
            <Type size={18} />
          </button>
          <div className="mx-1 h-8 w-px bg-[var(--color-separator)]" />
          <input
            type="color"
            value={paintColor}
            onChange={(event) => setPaintColor(event.currentTarget.value)}
            className="native-color-input h-10 w-10 cursor-pointer"
            aria-label="Paint color"
            title="Paint color"
          />
        </div>
      </div>
    </FloatingPanel>
  );
};

export default ToolsPanel;
