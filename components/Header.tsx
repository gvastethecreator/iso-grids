import React from "react";
import { Hexagon } from "lucide-react";

const Header: React.FC = () => {
  return (
    <div className="absolute top-0 left-0 p-6 z-0 pointer-events-none select-none opacity-50 hover:opacity-100 transition-opacity duration-500">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-zinc-900 rounded-lg border border-zinc-800 shadow-neo-sm">
          <Hexagon className="w-6 h-6 text-indigo-500" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-zinc-100 tracking-tight font-sans leading-none">
            Isometric Grid
          </h1>
          <p className="text-[10px] font-mono text-zinc-500 mt-1">PRO TOOL v1.0</p>
        </div>
      </div>
    </div>
  );
};

export default Header;
