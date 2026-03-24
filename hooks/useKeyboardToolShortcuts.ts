import { useEffect } from "react";

import { isTypingTarget } from "../utils/dom";
import type { ActiveTool } from "../components/panels/ToolsPanel";

interface KeyboardToolShortcutsOptions {
  setActiveTool: (tool: ActiveTool) => void;
  undo: () => void;
  redo: () => void;
}

export function useKeyboardToolShortcuts({
  setActiveTool,
  undo,
  redo,
}: KeyboardToolShortcutsOptions) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) {
        return;
      }

      const isMeta = event.ctrlKey || event.metaKey;

      if (isMeta && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if (isMeta) {
        return;
      }

      switch (event.key.toLowerCase()) {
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
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [redo, setActiveTool, undo]);
}
