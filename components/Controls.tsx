import React, { useState, useRef, ReactNode } from "react";
import { ChevronUp } from "lucide-react";
import { ChromePicker, type ColorResult } from "react-color";

interface ControlProps {
  label: string;
  icon: ReactNode;
}

interface SliderProps extends ControlProps {
  value: number;
  onChange: (value: number) => void;
  onSlideStart?: () => void;
  onSlideEnd?: () => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export const ControlSlider: React.FC<SliderProps> = ({
  label,
  icon,
  value,
  onChange,
  onSlideStart,
  onSlideEnd,
  min = 1,
  max = 50,
  step = 1,
  unit = "",
}) => {
  const safeValue = isNaN(value) ? min : value;

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1.5">
        <label className="flex items-center gap-2 text-xs font-semibold text-zinc-400 select-none">
          {icon} {label}
        </label>
        <span className="text-[10px] font-mono text-zinc-500 bg-black/40 px-1.5 py-0.5 rounded border border-white/5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
          {safeValue}
          {unit}
        </span>
      </div>
      <div className="relative h-6 flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={safeValue}
          onPointerDown={onSlideStart}
          onPointerUp={onSlideEnd}
          onInput={(e) => onChange(parseFloat(e.currentTarget.value))}
          className="w-full"
        />
      </div>
    </div>
  );
};

interface ColorProps extends ControlProps {
  value: string;
  onChange: (value: string) => void;
  onInteractionStart?: () => void;
}

export const ControlColor: React.FC<ColorProps> = ({
  label,
  icon,
  value,
  onChange,
  onInteractionStart,
}) => {
  const [displayPicker, setDisplayPicker] = useState(false);

  const handleOpen = () => {
    if (onInteractionStart) onInteractionStart();
    setDisplayPicker(true);
  };

  const handleClose = () => {
    setDisplayPicker(false);
  };

  const popover: React.CSSProperties = { position: "absolute", zIndex: 100, right: 0, top: "30px" };
  const cover: React.CSSProperties = {
    position: "fixed",
    top: "0px",
    right: "0px",
    bottom: "0px",
    left: "0px",
  };

  return (
    <div className="flex justify-between items-center mb-3 relative">
      <label className="flex items-center gap-2 text-xs font-semibold text-zinc-400 select-none">
        {icon}
        {label}
      </label>
      <div className="flex items-center gap-2 bg-black/20 p-1 rounded-lg border border-white/5 shadow-[inset_0_1px_3px_rgba(0,0,0,0.3)]">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-16 bg-transparent p-0.5 font-mono text-[10px] text-center text-zinc-300 outline-none uppercase"
        />
        <button
          type="button"
          onClick={handleOpen}
          className="w-6 h-6 rounded border border-black/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_1px_2px_rgba(0,0,0,0.5)] hover:scale-105 transition-transform"
          style={{ background: value }}
          aria-label={`Change color for ${label}`}
        />
      </div>
      {displayPicker && (
        <div style={popover}>
          <div style={cover} onClick={handleClose} />
          <div className="bg-zinc-900 p-2 rounded-lg border border-white/10 shadow-2xl relative z-50">
            <ChromePicker
              color={value}
              onChange={(color: ColorResult) => onChange(color.hex)}
              disableAlpha={true}
            />
          </div>
        </div>
      )}
    </div>
  );
};

interface ToggleProps extends ControlProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const Toggle: React.FC<ToggleProps> = ({ label, icon, checked, onChange }) => (
  <label className="flex items-center justify-between cursor-pointer mb-3 select-none p-1 rounded hover:bg-white/5 transition-colors">
    <span className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
      {icon}
      {label}
    </span>
    <div className="relative">
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {/* Track */}
      <div
        className={`block w-10 h-5 rounded-full transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6),inset_0_0_2px_rgba(0,0,0,0.4),0_1px_0_rgba(255,255,255,0.05)] ${checked ? "bg-indigo-900/60" : "bg-zinc-900"}`}
      ></div>

      {/* Thumb */}
      <div
        className={`absolute left-0.5 top-0.5 w-4 h-4 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] 
            bg-linear-to-b from-zinc-200 to-zinc-400
            shadow-[0_2px_4px_rgba(0,0,0,0.4),inset_0_1px_0_white]
            border border-black/20
            ${checked ? "translate-x-5 from-indigo-200 to-indigo-400" : ""}`}
      ></div>
    </div>
  </label>
);

interface SectionProps extends ControlProps {
  children: ReactNode;
  defaultOpen?: boolean;
}

export const CollapsibleSection: React.FC<SectionProps> = ({
  label,
  icon,
  children,
  defaultOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div className="mb-2 bg-black/20 rounded-lg border border-white/5 overflow-hidden">
      <button
        className="w-full flex justify-between items-center text-xs font-bold text-zinc-300 hover:text-white transition-colors py-2 px-3 bg-white/5 hover:bg-white/10"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="flex items-center gap-2 select-none drop-shadow-sm">
          {icon}
          {label}
        </span>
        <ChevronUp
          className={`w-3 h-3 text-zinc-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <div
        ref={contentRef}
        className="overflow-hidden transition-[height] duration-300 ease-in-out"
        style={{ height: isOpen ? contentRef.current?.scrollHeight : 0 }}
      >
        <div className="p-3 border-t border-black/20 shadow-[inset_0_4px_6px_rgba(0,0,0,0.2)]">
          {children}
        </div>
      </div>
    </div>
  );
};
