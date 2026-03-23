import React, { useState, useRef, useCallback, ReactNode, useEffect } from "react";
import { GripVertical, ChevronsUpDown } from "lucide-react";

interface Position {
  x?: number;
  y?: number;
  right?: number;
  bottom?: number;
}

interface FloatingPanelProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  initialPosition: Position;
  isInitiallyOpen?: boolean;
  width?: string;
}

const SNAP_THRESHOLD = 60;
const SNAP_MARGIN = 24;

const FloatingPanel: React.FC<FloatingPanelProps> = ({
  title,
  icon,
  children,
  initialPosition,
  isInitiallyOpen = true,
  width,
}) => {
  const [position, setPosition] = useState<Position>(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ initialX: 0, initialY: 0, offsetX: 0, offsetY: 0 });
  const contentRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(isInitiallyOpen);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (panelRef.current)
        panelRef.current.style.transition =
          "transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1), height 300ms ease-in-out";
    }, 100);
    return () => clearTimeout(timeout);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!panelRef.current) return;
    const newX = e.clientX - dragState.current.offsetX;
    const newY = e.clientY - dragState.current.offsetY;
    panelRef.current.style.transform = `translate(${newX}px, ${newY}px)`;
  }, []);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    document.body.style.cursor = "default";
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);

    if (!panelRef.current) return;
    panelRef.current.style.transition =
      "transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1), height 300ms ease-in-out";

    const rect = panelRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let finalX = rect.left;
    let finalY = rect.top;

    if (rect.left < SNAP_THRESHOLD) {
      finalX = SNAP_MARGIN;
    } else if (vw - rect.right < SNAP_THRESHOLD) {
      finalX = vw - rect.width - SNAP_MARGIN;
    }

    if (rect.top < SNAP_THRESHOLD) {
      finalY = SNAP_MARGIN;
    } else if (vh - rect.bottom < SNAP_THRESHOLD) {
      finalY = vh - rect.height - SNAP_MARGIN;
    }

    setPosition({ x: finalX, y: finalY });
  }, [handleMouseMove]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("button, input, select, .react-color")) return;

      e.preventDefault();
      setIsDragging(true);
      if (!panelRef.current) return;
      panelRef.current.style.transition = "none";

      const rect = panelRef.current.getBoundingClientRect();

      dragState.current = {
        initialX: rect.left,
        initialY: rect.top,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
      };
      document.body.style.cursor = "grabbing";

      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    },
    [handleMouseMove, handleMouseUp],
  );

  const getStyle = (): React.CSSProperties => {
    if (isDragging) return {};

    const style: React.CSSProperties = { transform: "" };
    if (position.x !== undefined && position.y !== undefined) {
      style.transform = `translate(${position.x}px, ${position.y}px)`;
    } else {
      if (position.x !== undefined) style.left = position.x;
      if (position.y !== undefined) style.top = position.y;
      if (position.right !== undefined) style.right = position.right;
      if (position.bottom !== undefined) style.bottom = position.bottom;
    }
    return style;
  };

  // Neo-Tactile Classes
  const panelClasses = `
    fixed 
    bg-zinc-900/80 backdrop-blur-xl 
    rounded-xl 
    shadow-[0_8px_32px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.1)] 
    overflow-hidden 
    draggable-panel 
    border border-black/50
    ring-1 ring-white/10
    group
    z-30
  `;

  const panelStyle = {
    ...getStyle(),
    width: width ?? "280px",
    opacity: 1,
    viewTransitionName: `panel-${title.replace(/\s+/g, "-")}`,
  } as React.CSSProperties;

  return (
    <div ref={panelRef} className={panelClasses} style={panelStyle}>
      <header
        className="
            flex items-center justify-between p-2 
            cursor-grab active:cursor-grabbing 
            bg-gradient-to-b from-white/5 to-transparent
            border-b border-black/40
        "
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-2 text-zinc-100 select-none pl-1">
          <GripVertical
            size={14}
            className="text-zinc-600 group-hover:text-zinc-400 transition-colors"
          />
          <div className="text-indigo-400 drop-shadow-md">{icon}</div>
          <h3 className="font-semibold text-[11px] uppercase tracking-wider text-zinc-300 drop-shadow-sm">
            {title}
          </h3>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 text-zinc-500 hover:text-zinc-200 hover:bg-white/10 rounded-md transition-colors"
          aria-label={isOpen ? "Collapse Panel" : "Expand Panel"}
        >
          <ChevronsUpDown size={14} />
        </button>
      </header>
      <div
        ref={contentRef}
        className="overflow-hidden transition-[height] duration-300 ease-in-out bg-zinc-900/30"
        style={{ height: isOpen ? contentRef.current?.scrollHeight : 0 }}
      >
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};

export default FloatingPanel;
