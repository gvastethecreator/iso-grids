import React, { useRef, useState, useEffect } from "react";
import { ChevronUp, Download, FileJson, Image as ImageIcon, Upload } from "lucide-react";

interface ExportMenuProps {
  onExport: (format: "svg" | "png") => void;
  onSaveJson: () => void;
  onLoadJson: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

const ExportMenu: React.FC<ExportMenuProps> = ({
  onExport,
  onSaveJson,
  onLoadJson,
  fileInputRef,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div ref={menuRef} className="fixed right-6 bottom-6 z-30">
      <div
        className="tui-menu"
        data-open={isOpen ? "true" : "false"}
        role="menu"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="tui-menu-kicker">Export</div>
        <button
          type="button"
          role="menuitem"
          onClick={() => handleAction(() => onExport("svg"))}
          className="tui-menu-item"
        >
          <FileJson size={16} />
          <span>Download SVG</span>
        </button>
        <button
          type="button"
          role="menuitem"
          onClick={() => handleAction(() => onExport("png"))}
          className="tui-menu-item"
        >
          <ImageIcon size={16} />
          <span>Download PNG</span>
        </button>
        <hr className="tui-sep" style={{ margin: 0 }} />
        <div className="tui-menu-kicker">Project</div>
        <button
          type="button"
          role="menuitem"
          onClick={() => handleAction(onSaveJson)}
          className="tui-menu-item"
        >
          <Download size={16} />
          <span>Save JSON</span>
        </button>
        <button
          type="button"
          role="menuitem"
          onClick={() => fileInputRef.current?.click()}
          className="tui-menu-item"
        >
          <Upload size={16} />
          <span>Load JSON</span>
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={onLoadJson}
          accept=".json"
          className="hidden"
        />
      </div>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="tui-fab"
        aria-label="Export options"
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        {isOpen ? <ChevronUp size={20} /> : <Download size={20} />}
      </button>
    </div>
  );
};

export default ExportMenu;
