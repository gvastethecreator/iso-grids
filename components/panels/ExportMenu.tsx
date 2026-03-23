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
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div ref={menuRef} className="fixed bottom-6 right-6 z-30 font-sans">
      <div
        className={`absolute bottom-full right-0 mb-4 w-64 bg-zinc-900/90 backdrop-blur-xl rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,1),0_0_0_1px_rgba(255,255,255,0.1)] overflow-hidden transition-all duration-250 ease-out origin-bottom-right ${isOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-90 translate-y-4 pointer-events-none"}`}
      >
        <div className="px-4 py-2.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider bg-black/40 border-b border-white/5">
          Export As
        </div>
        <button
          onClick={() => handleAction(() => onExport("svg"))}
          className="w-full flex items-center gap-3 px-5 py-3 text-left text-sm text-zinc-300 hover:text-white hover:bg-white/5 transition-colors group"
        >
          <FileJson
            size={16}
            className="text-indigo-400 group-hover:scale-110 transition-transform"
          />
          <span>Download Vector (SVG)</span>
        </button>
        <button
          onClick={() => handleAction(() => onExport("png"))}
          className="w-full flex items-center gap-3 px-5 py-3 text-left text-sm text-zinc-300 hover:text-white hover:bg-white/5 transition-colors group"
        >
          <ImageIcon
            size={16}
            className="text-pink-400 group-hover:scale-110 transition-transform"
          />
          <span>Download Image (PNG)</span>
        </button>
        <div className="h-px bg-white/5 mx-4"></div>
        <div className="px-4 py-2.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider bg-black/40 border-b border-white/5 border-t">
          Project File
        </div>
        <button
          onClick={() => handleAction(onSaveJson)}
          className="w-full flex items-center gap-3 px-5 py-3 text-left text-sm text-zinc-300 hover:text-white hover:bg-white/5 transition-colors group"
        >
          <Download
            size={16}
            className="text-emerald-400 group-hover:scale-110 transition-transform"
          />
          <span>Save State (JSON)</span>
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center gap-3 px-5 py-3 text-left text-sm text-zinc-300 hover:text-white hover:bg-white/5 transition-colors group"
        >
          <Upload size={16} className="text-amber-400 group-hover:scale-110 transition-transform" />
          <span>Load State (JSON)</span>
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
        onClick={() => setIsOpen(!isOpen)}
        className={`
                    w-14 h-14 rounded-full flex items-center justify-center 
                    text-white shadow-[0_8px_16px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.2)] 
                    transition-all duration-200 ease-in-out border border-black/50 border-t-white/10
                    active:translate-y-0.5 active:shadow-inner
                    ${isOpen ? "bg-zinc-200 text-black shadow-[0_0_20px_rgba(255,255,255,0.3)]" : "bg-linear-to-br from-indigo-500 to-indigo-700 hover:from-indigo-400 hover:to-indigo-600"}
                `}
        aria-label="Export options"
      >
        {isOpen ? <ChevronUp size={24} /> : <Download size={24} />}
      </button>
    </div>
  );
};

export default ExportMenu;
