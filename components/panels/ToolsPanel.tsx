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
  const toolButtonBase =
    "tactile-surface p-2.5 rounded transition-all duration-150 text-zinc-400 hover:text-zinc-100";
  const toolButtonActive =
    "active text-indigo-400 !border-t-black/20 !border-b-white/10 !bg-zinc-950";

  return (
    <FloatingPanel
      title="Tools"
      icon={<Wand2 size={15} />}
      width="auto"
      initialPosition={{ right: 24, y: 24 }}
      collapseOnSmallScreens
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            className={`${toolButtonBase} ${!canUndo ? "opacity-30" : ""}`}
          >
            <Undo2 size={18} />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            className={`${toolButtonBase} ${!canRedo ? "opacity-30" : ""}`}
          >
            <Redo2 size={18} />
          </button>
        </div>
        <div className="h-px bg-zinc-800 w-full shadow-[0_1px_0_rgba(255,255,255,0.05)]"></div>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setActiveTool("select")}
            title="Move & Pan (V)"
            aria-label="Select Tool"
            className={`${toolButtonBase} ${activeTool === "select" ? toolButtonActive : ""}`}
          >
            <Move size={18} />
          </button>
          <button
            onClick={() => setActiveTool("paint")}
            title="Paint Cells (B)"
            aria-label="Paint Tool"
            className={`${toolButtonBase} ${activeTool === "paint" ? toolButtonActive : ""}`}
          >
            <Paintbrush size={18} />
          </button>
          <button
            onClick={() => setActiveTool("text")}
            title="Add Text (T)"
            aria-label="Text Tool"
            className={`${toolButtonBase} ${activeTool === "text" ? toolButtonActive : ""}`}
          >
            <Type size={18} />
          </button>
          <div className="w-px h-8 bg-zinc-950 border-r border-white/10 mx-1"></div>
          <input
            type="color"
            value={paintColor}
            onChange={(event) => setPaintColor(event.currentTarget.value)}
            className="native-color-input w-10 h-10 cursor-pointer rounded border border-black/50"
            aria-label="Paint color"
            title="Paint color"
          />
        </div>
      </div>
    </FloatingPanel>
  );
};

export default ToolsPanel;
