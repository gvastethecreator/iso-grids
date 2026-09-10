import React, { useState, type CSSProperties, type ReactNode } from "react";
import { ChevronUp } from "lucide-react";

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
  const progress = ((safeValue - min) / (max - min)) * 100;

  return (
    <div className="tui-field">
      <div className="tui-field-head">
        <label className="tui-label">
          <span className="tui-icon">{icon}</span>
          {label}
        </label>
        <span className="tui-value">
          {safeValue}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={safeValue}
        onPointerDown={onSlideStart}
        onPointerUp={onSlideEnd}
        onInput={(e) => onChange(parseFloat(e.currentTarget.value))}
        className="tui-range"
        style={{ "--range-progress": `${progress}%` } as CSSProperties}
      />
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
  const colorInputValue = /^#[0-9a-f]{6}$/i.test(value) ? value : "#000000";

  return (
    <div className="tui-color-row">
      <label className="tui-label">
        <span className="tui-icon">{icon}</span>
        {label}
      </label>
      <div className="tui-color-control">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} hex value`}
          className="tui-color-hex"
        />
        <input
          type="color"
          value={colorInputValue}
          onPointerDown={onInteractionStart}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="native-color-input h-7 w-7 cursor-pointer"
          aria-label={`Change color for ${label}`}
        />
      </div>
    </div>
  );
};

interface ToggleProps extends ControlProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const Toggle: React.FC<ToggleProps> = ({ label, icon, checked, onChange }) => (
  <label className="tui-toggle">
    <span className="tui-label">
      <span className="tui-icon">{icon}</span>
      {label}
    </span>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.currentTarget.checked)} />
    <span className="tui-toggle-track" aria-hidden="true">
      <span className="tui-toggle-thumb" />
    </span>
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

  return (
    <div className="tui-section">
      <button
        type="button"
        className="tui-section-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span className="tui-label">
          <span className="tui-icon">{icon}</span>
          {label}
        </span>
        <ChevronUp className="tui-chevron h-3 w-3" data-open={isOpen ? "true" : "false"} />
      </button>
      <div className="tui-section-body" data-open={isOpen ? "true" : "false"}>
        <div className="tui-section-body-inner">
          <div className="tui-section-content">{children}</div>
        </div>
      </div>
    </div>
  );
};
