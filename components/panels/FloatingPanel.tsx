import React, { useState, useRef, useCallback, ReactNode, useEffect, useId } from "react";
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
  collapseOnSmallScreens?: boolean;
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
  collapseOnSmallScreens = false,
  width,
}) => {
  const [position, setPosition] = useState<Position>(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ initialX: 0, initialY: 0, offsetX: 0, offsetY: 0 });
  const contentRef = useRef<HTMLDivElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedInsideRef = useRef<HTMLElement | null>(null);

  const [isOpen, setIsOpen] = useState(
    () =>
      isInitiallyOpen &&
      !(
        collapseOnSmallScreens &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(max-width: 640px)").matches
      ),
  );
  const panelId = useId();
  const titleId = `${panelId}-title`;
  const contentId = `${panelId}-content`;
  const instructionsId = `${panelId}-instructions`;

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (panelRef.current)
        panelRef.current.style.transition =
          "transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1), height 300ms ease-in-out";
    }, 100);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (panelRef.current?.contains(document.activeElement)) {
        toggleButtonRef.current?.focus();
      }
      return;
    }

    const frame = requestAnimationFrame(() => {
      const focusable = contentRef.current?.querySelector<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );

      if (focusable && document.activeElement === toggleButtonRef.current) {
        focusable.focus();
      } else if (
        lastFocusedInsideRef.current &&
        contentRef.current?.contains(lastFocusedInsideRef.current)
      ) {
        lastFocusedInsideRef.current.focus();
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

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
      if ((e.target as HTMLElement).closest("button, input, select")) return;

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

  const movePanelByKeyboard = useCallback((deltaX: number, deltaY: number) => {
    if (!panelRef.current) {
      return;
    }

    const rect = panelRef.current.getBoundingClientRect();
    const nextX = Math.min(
      Math.max(rect.left + deltaX, SNAP_MARGIN),
      window.innerWidth - rect.width - SNAP_MARGIN,
    );
    const nextY = Math.min(
      Math.max(rect.top + deltaY, SNAP_MARGIN),
      window.innerHeight - rect.height - SNAP_MARGIN,
    );

    setPosition({ x: nextX, y: nextY });
  }, []);

  const handleHeaderKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? 24 : 12;

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          movePanelByKeyboard(-step, 0);
          break;
        case "ArrowRight":
          e.preventDefault();
          movePanelByKeyboard(step, 0);
          break;
        case "ArrowUp":
          e.preventDefault();
          movePanelByKeyboard(0, -step);
          break;
        case "ArrowDown":
          e.preventDefault();
          movePanelByKeyboard(0, step);
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          setIsOpen((previous) => !previous);
          break;
        case "Escape":
          if (isOpen) {
            e.preventDefault();
            setIsOpen(false);
            toggleButtonRef.current?.focus();
          }
          break;
      }
    },
    [isOpen, movePanelByKeyboard],
  );

  const handleTogglePanel = useCallback(() => {
    if (contentRef.current?.contains(document.activeElement)) {
      lastFocusedInsideRef.current = document.activeElement as HTMLElement;
    }
    setIsOpen((previous) => !previous);
  }, []);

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
    <div
      ref={panelRef}
      className={panelClasses}
      style={panelStyle}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={instructionsId}
    >
      <header
        className="
            flex items-center justify-between p-2 
            cursor-grab active:cursor-grabbing 
          bg-[linear-gradient(to_bottom,rgba(255,255,255,0.05),transparent)]
            border-b border-black/40
        "
        onMouseDown={handleMouseDown}
        onKeyDown={handleHeaderKeyDown}
        tabIndex={0}
        aria-describedby={instructionsId}
      >
        <div className="flex items-center gap-2 text-zinc-100 select-none pl-1">
          <GripVertical
            size={14}
            className="text-zinc-600 group-hover:text-zinc-400 transition-colors"
          />
          <div className="text-indigo-400 drop-shadow-md">{icon}</div>
          <h3
            id={titleId}
            className="font-semibold text-[11px] uppercase tracking-wider text-zinc-300 drop-shadow-sm"
          >
            {title}
          </h3>
        </div>
        <span id={instructionsId} className="sr-only">
          Usa las flechas para mover el panel, Enter o espacio para expandir o colapsar, y Escape
          para colapsarlo.
        </span>
        <button
          ref={toggleButtonRef}
          type="button"
          onClick={handleTogglePanel}
          className="p-1 text-zinc-500 hover:text-zinc-200 hover:bg-white/10 rounded-md transition-colors"
          aria-label={isOpen ? `Collapse ${title}` : `Expand ${title}`}
          aria-controls={contentId}
          aria-expanded={isOpen}
        >
          <ChevronsUpDown size={14} />
        </button>
      </header>
      <div
        id={contentId}
        ref={contentRef}
        className="overflow-hidden transition-[height] duration-300 ease-in-out bg-zinc-900/30"
        style={{ height: isOpen ? contentRef.current?.scrollHeight : 0 }}
        aria-hidden={!isOpen}
      >
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};

export default FloatingPanel;
