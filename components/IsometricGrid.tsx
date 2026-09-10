import React, {
  useRef,
  useEffect,
  forwardRef,
  useState,
  useMemo,
  useImperativeHandle,
  memo,
  useCallback,
} from "react";
import { gsap } from "gsap";
import type { GridParams, ViewState, CellLabel } from "../types";
import { useRafThrottledCallback } from "../hooks/useRafThrottledCallback";

type ActiveTool = "select" | "paint" | "text";

interface IsometricGridProps extends Omit<GridParams, "viewState"> {
  onParamsChange: (newParams: Partial<GridParams>) => void;
  onCommitParamsChange?: (newParams: Partial<GridParams>) => void;
  onInteractionStart?: () => void;
  activeTool: ActiveTool;
  paintColor: string;
  onGridInteraction: (gridX: number, gridY: number, type: "click" | "drag") => void;
  onCellDoubleClick: (id: string) => void;
  onLabelUpdate: (label: Partial<CellLabel> & { id: string }) => void;
  onLabelDoubleClick: (id: string) => void;
  selectedLabelId?: string | null;
  onLabelSelect: (id: string | null) => void;
  onViewChange?: (view: ViewState) => void;
  viewStateRefExternal?: React.MutableRefObject<ViewState>;
  viewSyncKey?: number;
}

const ANIM_DURATION = 0.05;
const ANIM_EASE = "power1.out";

function isChromeInk(color: string) {
  const value = color.trim().toLowerCase();
  return (
    value === "#bbbbbb" ||
    value === "#bbb" ||
    value === "#cccccc" ||
    value === "#ccc" ||
    value === "#111111" ||
    value === "#111" ||
    value === "#e4e4e7"
  );
}

const IsometricGrid = forwardRef<SVGSVGElement, IsometricGridProps>((props, ref) => {
  const propsRef = useRef(props);
  propsRef.current = props;

  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const internalSvgRef = useRef<SVGSVGElement>(null);
  useImperativeHandle(ref, () => internalSvgRef.current!);

  // Internal view state if external is not provided
  const internalViewStateRef = useRef<ViewState>({ offset: { x: 0, y: 0 }, zoom: 1 });
  const viewStateRef = props.viewStateRefExternal || internalViewStateRef;

  const panState = useRef({ isPanning: false, start: { x: 0, y: 0 } });

  // Ref to track painting state
  const paintState = useRef({ isPainting: false, lastPainted: "" });

  const dragState = useRef<{
    type: "label" | "cell";
    id: string;
    element: SVGElement;
    finalGridPos: { x: number; y: number };
    moved: boolean;
  } | null>(null);

  const groupRef = useRef<SVGGElement>(null);
  const viewGroupRef = useRef<SVGGElement>(null);
  const previewGroupRef = useRef<SVGGElement>(null);
  const bgGridGroupRef = useRef<SVGGElement>(null);
  const mainGridLinesGroupRef = useRef<SVGGElement>(null);
  const fillGroupRef = useRef<SVGGElement>(null);
  const coloredCellsGroupRef = useRef<SVGGElement>(null);
  const labelsGroupRef = useRef<SVGGElement>(null);
  const selectionHighlightGroupRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setContainerSize({ width: entry.contentRect.width, height: entry.contentRect.height });
      }
    });
    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  const projection = useMemo(() => {
    const { width, depth, projectionAngle, padding, labels } = props;
    const { width: containerWidth, height: containerHeight } = containerSize;

    const BASE_TILE_WIDTH = 100;
    const verticalRatioBase = projectionAngle / 100;
    const BASE_TILE_HEIGHT = BASE_TILE_WIDTH * verticalRatioBase;

    const toIsoUnscaled = (x: number, y: number) => ({
      x: (x - y) * (BASE_TILE_WIDTH / 2),
      y: (x + y) * (BASE_TILE_HEIGHT / 2),
    });

    let minCoordX = 0,
      maxCoordX = width,
      minCoordY = 0,
      maxCoordY = depth;
    labels.forEach((l) => {
      minCoordX = Math.min(minCoordX, l.x);
      maxCoordX = Math.max(maxCoordX, l.x + 1);
      minCoordY = Math.min(minCoordY, l.y);
      maxCoordY = Math.max(maxCoordY, l.y + 1);
    });

    const cornersUnscaled = [
      toIsoUnscaled(minCoordX, minCoordY),
      toIsoUnscaled(maxCoordX, minCoordY),
      toIsoUnscaled(minCoordX, maxCoordY),
      toIsoUnscaled(maxCoordX, maxCoordY),
    ];
    const minXUnscaled = Math.min(...cornersUnscaled.map((p) => p.x));
    const minYUnscaled = Math.min(...cornersUnscaled.map((p) => p.y));
    const gridWidthUnscaled = Math.max(...cornersUnscaled.map((p) => p.x)) - minXUnscaled;
    const gridHeightUnscaled = Math.max(...cornersUnscaled.map((p) => p.y)) - minYUnscaled;

    let scale = 1;
    if (
      gridWidthUnscaled > 0 &&
      gridHeightUnscaled > 0 &&
      containerWidth > 0 &&
      containerHeight > 0
    ) {
      scale = Math.min(
        (containerWidth - padding * 2) / gridWidthUnscaled,
        (containerHeight - padding * 2) / gridHeightUnscaled,
      );
    }

    const TILE_WIDTH = BASE_TILE_WIDTH * scale;
    const TILE_HEIGHT = TILE_WIDTH * (projectionAngle / 100);

    const minX = minXUnscaled * scale;
    const gridWidth = gridWidthUnscaled * scale;
    const minY = minYUnscaled * scale;
    const gridHeight = gridHeightUnscaled * scale;
    const translateX = (containerWidth - gridWidth) / 2 - minX;
    const translateY = (containerHeight - gridHeight) / 2 - minY;

    const toIso = (x: number, y: number) => ({
      x: (x - y) * (TILE_WIDTH / 2),
      y: (x + y) * (TILE_HEIGHT / 2),
    });

    const fromIso = (screenX: number, screenY: number): { x: number; y: number } => {
      const svg = internalSvgRef.current;
      if (!svg) return { x: 0, y: 0 };
      const point = svg.createSVGPoint();
      point.x = screenX;
      point.y = screenY;

      const viewCTM = viewGroupRef.current?.getScreenCTM();
      const gridCTM = groupRef.current?.getScreenCTM();
      if (!viewCTM || !gridCTM) return { x: 0, y: 0 };

      const groupCTM = viewCTM.multiply(gridCTM);

      const invertedMatrix = groupCTM.inverse();
      const isoPoint = point.matrixTransform(invertedMatrix);

      const a = TILE_WIDTH / 2;
      const b = TILE_HEIGHT / 2;
      if (a === 0 || b === 0) return { x: 0, y: 0 };

      const termX = isoPoint.x / (2 * a);
      const termY = isoPoint.y / (2 * b);
      const gridX = termY + termX;
      const gridY = termY - termX;
      return { x: gridX, y: gridY };
    };

    return { TILE_WIDTH, TILE_HEIGHT, translateX, translateY, toIso, fromIso, scale };
  }, [props.width, props.depth, props.projectionAngle, props.padding, props.labels, containerSize]);

  // Sync external zoom/pan changes
  useEffect(() => {
    if (!viewGroupRef.current) return;
    const { offset, zoom } = viewStateRef.current;
    gsap.set(viewGroupRef.current, {
      attr: { transform: `translate(${offset.x}, ${offset.y}) scale(${zoom})` },
    });
  }, [props.viewSyncKey]); // Trigger when parent notifies of view change (e.g. reset)

  // -- GSAP Animations (Grouped for readability) --
  useEffect(() => {
    const { translateX, translateY } = projection;
    gsap.to(groupRef.current, {
      attr: { transform: `translate(${translateX}, ${translateY})` },
      duration: ANIM_DURATION,
      ease: ANIM_EASE,
    });
  }, [projection.translateX, projection.translateY]);

  useEffect(() => {
    if (!bgGridGroupRef.current?.children) return;
    const { backgroundGrid, lineThickness, width, depth } = props;
    const { toIso } = projection;
    gsap.to(bgGridGroupRef.current, {
      opacity: backgroundGrid.enabled ? 1 : 0,
      attr: { stroke: "var(--ink)", "stroke-width": Math.max(0.35, lineThickness * 0.45) },
      duration: ANIM_DURATION,
      ease: ANIM_EASE,
    });

    const ext = backgroundGrid.extension;
    const offsetX = -ext;
    const offsetY = -ext;

    let yLinesPathData = "";
    for (let y = 0; y <= depth + 2 * ext; y++) {
      const p1 = toIso(offsetX, y + offsetY);
      const p2 = toIso(width + ext, y + offsetY);
      yLinesPathData += `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} `;
    }

    let xLinesPathData = "";
    for (let x = 0; x <= width + 2 * ext; x++) {
      const p1 = toIso(x + offsetX, offsetY);
      const p2 = toIso(x + offsetX, depth + ext);
      xLinesPathData += `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} `;
    }

    if (bgGridGroupRef.current.children[0])
      gsap.to(bgGridGroupRef.current.children[0], {
        attr: { d: yLinesPathData },
        duration: ANIM_DURATION,
        ease: ANIM_EASE,
      });
    if (bgGridGroupRef.current.children[1])
      gsap.to(bgGridGroupRef.current.children[1], {
        attr: { d: xLinesPathData },
        duration: ANIM_DURATION,
        ease: ANIM_EASE,
      });
  }, [props.backgroundGrid, props.lineThickness, props.width, props.depth, projection]);

  useEffect(() => {
    if (!fillGroupRef.current?.children) return;
    const { width, depth } = props;
    const { toIso } = projection;

    let fillPathData = "";
    if (width > 0 && depth > 0) {
      // Optimization: Create a single large polygon for the floor instead of individual cells for the base layer
      const p1 = toIso(0, 0);
      const p2 = toIso(width, 0);
      const p3 = toIso(width, depth);
      const p4 = toIso(0, depth);
      fillPathData = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y} L ${p4.x} ${p4.y} Z`;
    }

    const fillPath = fillGroupRef.current.children[0];
    if (fillPath)
      gsap.to(fillPath, { attr: { d: fillPathData }, duration: ANIM_DURATION, ease: ANIM_EASE });
  }, [props.width, props.depth, projection]);

  useEffect(() => {
    if (!mainGridLinesGroupRef.current?.children) return;
    const { lineThickness, width, depth } = props;
    const { toIso } = projection;
    gsap.to(mainGridLinesGroupRef.current, {
      attr: { stroke: "var(--ink)", "stroke-width": lineThickness },
      duration: ANIM_DURATION,
      ease: ANIM_EASE,
    });

    let yLinesPathData = "";
    for (let y = 0; y <= depth; y++) {
      const p1 = toIso(0, y);
      const p2 = toIso(width, y);
      yLinesPathData += `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} `;
    }
    let xLinesPathData = "";
    for (let x = 0; x <= width; x++) {
      const p1 = toIso(x, 0);
      const p2 = toIso(x, depth);
      xLinesPathData += `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} `;
    }

    if (mainGridLinesGroupRef.current.children[0])
      gsap.to(mainGridLinesGroupRef.current.children[0], {
        attr: { d: yLinesPathData },
        duration: ANIM_DURATION,
        ease: ANIM_EASE,
      });
    if (mainGridLinesGroupRef.current.children[1])
      gsap.to(mainGridLinesGroupRef.current.children[1], {
        attr: { d: xLinesPathData },
        duration: ANIM_DURATION,
        ease: ANIM_EASE,
      });
  }, [props.lineThickness, props.width, props.depth, projection]);

  useEffect(() => {
    if (!coloredCellsGroupRef.current) return;
    const { coloredCells } = props;
    const { toIso } = projection;
    coloredCells.forEach((cell) => {
      const cellElement = coloredCellsGroupRef.current?.querySelector(`[data-id="${cell.id}"]`);
      if (cellElement) {
        const { x: cx, y: cy, color } = cell;
        const top = [toIso(cx, cy), toIso(cx + 1, cy), toIso(cx + 1, cy + 1), toIso(cx, cy + 1)];
        const d = `M ${top.map((p) => `${p.x} ${p.y}`).join(" L ")} Z`;
        gsap.to(cellElement, {
          attr: { d, fill: color },
          duration: ANIM_DURATION,
          ease: ANIM_EASE,
        });
      }
    });
  }, [props.coloredCells, projection]);

  useEffect(() => {
    if (!labelsGroupRef.current) return;
    const { labels } = props;
    const { toIso, TILE_WIDTH, TILE_HEIGHT } = projection;
    labels.forEach((label) => {
      const labelGroup = labelsGroupRef.current?.querySelector(`[data-id="${label.id}"]`);
      if (labelGroup) {
        const p1 = toIso(label.x, label.y);
        const p2 = toIso(label.x + 1, label.y);
        const p3 = toIso(label.x + 1, label.y + 1);
        const p4 = toIso(label.x, label.y + 1);
        const centerX = (p1.x + p2.x + p3.x + p4.x) / 4;
        const centerY = (p1.y + p2.y + p3.y + p4.y) / 4;
        let angle = 0;
        const rotationAngle =
          TILE_WIDTH > 0 ? Math.atan(TILE_HEIGHT / TILE_WIDTH) * (180 / Math.PI) : 0;
        if (label.orientation === "top-x") angle = rotationAngle;
        if (label.orientation === "top-y") angle = -rotationAngle;
        gsap.to(labelGroup, {
          attr: { transform: `translate(${centerX}, ${centerY}) rotate(${angle})` },
          duration: ANIM_DURATION,
          ease: ANIM_EASE,
        });
        gsap.to(labelGroup.querySelector("text"), {
          attr: { fill: isChromeInk(label.color) ? "var(--ink)" : label.color },
          duration: ANIM_DURATION,
          ease: ANIM_EASE,
        });
      }
    });

    const selectedLabel = labels.find((l) => l.id === props.selectedLabelId);
    const highlightEl = selectionHighlightGroupRef.current?.children[0];
    if (selectedLabel && highlightEl) {
      const p1 = toIso(selectedLabel.x, selectedLabel.y);
      const p2 = toIso(selectedLabel.x + 1, selectedLabel.y);
      const p3 = toIso(selectedLabel.x + 1, selectedLabel.y + 1);
      const p4 = toIso(selectedLabel.x, selectedLabel.y + 1);
      const d = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y} L ${p4.x} ${p4.y} Z`;
      gsap.to(highlightEl, {
        attr: { d, visibility: "visible" },
        duration: ANIM_DURATION,
        ease: ANIM_EASE,
      });
    } else if (highlightEl) {
      gsap.to(highlightEl, { attr: { visibility: "hidden" }, duration: 0 });
    }
  }, [props.labels, props.selectedLabelId, projection]);

  const handleDragMouseDown = (type: "label" | "cell", id: string, e: React.MouseEvent) => {
    if (props.activeTool !== "select") return;
    props.onInteractionStart?.();

    const element = e.currentTarget as SVGElement;
    let initialGridPos = { x: 0, y: 0 };
    if (type === "label") {
      const l = props.labels.find((lbl) => lbl.id === id);
      if (l) initialGridPos = { x: l.x, y: l.y };
      props.onLabelSelect(id);
    } else {
      const c = props.coloredCells.find((cell) => cell.id === id);
      if (c) initialGridPos = { x: c.x, y: c.y };
    }

    dragState.current = { type, id, element, finalGridPos: initialGridPos, moved: false };
    document.body.style.cursor = "grabbing";
  };

  const handleLabelClick = (label: CellLabel, e: React.MouseEvent) => {
    e.stopPropagation();
    if (props.activeTool === "select" && !dragState.current?.moved) {
      props.onLabelSelect(label.id);
    }
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as SVGElement).closest(".interactive-grid-element")) return;
    if (props.selectedLabelId) props.onLabelSelect(null);
  };

  const getCursor = useCallback(() => {
    switch (propsRef.current.activeTool) {
      case "select":
        return "grab";
      case "paint":
        return "crosshair";
      case "text":
        return "text";
      default:
        return "default";
    }
  }, []);

  const updateDraggedElement = useRafThrottledCallback((clientX: number, clientY: number) => {
    if (!dragState.current) {
      return;
    }

    const { fromIso, toIso, TILE_WIDTH, TILE_HEIGHT } = projection;
    const { element, type, id } = dragState.current;

    const newGridPos = fromIso(clientX, clientY);
    let gridX = Math.round(newGridPos.x);
    let gridY = Math.round(newGridPos.y);

    if (type === "label") {
      dragState.current.finalGridPos = { x: gridX, y: gridY };
      const p1 = toIso(gridX, gridY);
      const p2 = toIso(gridX + 1, gridY);
      const p3 = toIso(gridX + 1, gridY + 1);
      const p4 = toIso(gridX, gridY + 1);
      const centerX = (p1.x + p2.x + p3.x + p4.x) / 4;
      const centerY = (p1.y + p2.y + p3.y + p4.y) / 4;

      const originalLabel = props.labels.find((label) => label.id === id);
      if (originalLabel) {
        let angle = 0;
        const rotationAngle =
          TILE_WIDTH > 0 ? Math.atan(TILE_HEIGHT / TILE_WIDTH) * (180 / Math.PI) : 0;
        if (originalLabel.orientation === "top-x") angle = rotationAngle;
        if (originalLabel.orientation === "top-y") angle = -rotationAngle;
        gsap.to(element, {
          attr: { transform: `translate(${centerX}, ${centerY}) rotate(${angle})` },
          duration: 0,
          ease: "none",
        });
      }
      return;
    }

    gridX = Math.max(0, Math.min(props.width - 1, gridX));
    gridY = Math.max(0, Math.min(props.depth - 1, gridY));
    dragState.current.finalGridPos = { x: gridX, y: gridY };
    const top = [
      toIso(gridX, gridY),
      toIso(gridX + 1, gridY),
      toIso(gridX + 1, gridY + 1),
      toIso(gridX, gridY + 1),
    ];
    const d = `M ${top.map((point) => `${point.x} ${point.y}`).join(" L ")} Z`;
    gsap.to(element, { attr: { d }, duration: 0, ease: "none" });
  });

  const updateContainerInteraction = useRafThrottledCallback((clientX: number, clientY: number) => {
    if (panState.current.isPanning) {
      viewStateRef.current.offset = {
        x: clientX - panState.current.start.x,
        y: clientY - panState.current.start.y,
      };
      gsap.set(viewGroupRef.current, {
        attr: {
          transform: `translate(${viewStateRef.current.offset.x}, ${viewStateRef.current.offset.y}) scale(${viewStateRef.current.zoom})`,
        },
      });
      props.onViewChange?.({ ...viewStateRef.current });
      return;
    }

    const { fromIso, toIso } = projection;
    const gridPos = fromIso(clientX, clientY);
    const gridX = Math.floor(gridPos.x);
    const gridY = Math.floor(gridPos.y);

    if (props.activeTool === "paint" || props.activeTool === "text") {
      const top = [
        toIso(gridX, gridY),
        toIso(gridX + 1, gridY),
        toIso(gridX + 1, gridY + 1),
        toIso(gridX, gridY + 1),
      ];
      const d = `M ${top.map((point) => `${point.x} ${point.y}`).join(" L ")} Z`;

      const previewPath = previewGroupRef.current?.children[0];
      if (previewPath) {
        if (props.activeTool === "paint") {
          gsap.set(previewPath, {
            attr: {
              d,
              fill: props.paintColor,
              opacity: 0.5,
              stroke: "white",
              strokeWidth: 2 / viewStateRef.current.zoom,
              visibility: "visible",
            },
          });
        } else {
          gsap.set(previewPath, {
            attr: {
              d,
              fill: "none",
              stroke: "#a1a1aa",
              strokeDasharray: "4",
              strokeWidth: 1.5 / viewStateRef.current.zoom,
              opacity: 1,
              visibility: "visible",
            },
          });
        }
      }
    } else {
      const previewPath = previewGroupRef.current?.children[0];
      if (previewPath) {
        gsap.set(previewPath, { attr: { visibility: "hidden" } });
      }
    }

    if (props.activeTool === "paint" && paintState.current.isPainting) {
      const cellKey = `${gridX},${gridY}`;
      if (paintState.current.lastPainted !== cellKey) {
        paintState.current.lastPainted = cellKey;
        props.onGridInteraction(gridX, gridY, "drag");
      }
    }
  });

  const updateWheelZoom = useRafThrottledCallback(
    (clientX: number, clientY: number, deltaY: number) => {
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const mouseX = clientX - rect.left;
      const mouseY = clientY - rect.top;

      const zoomFactor = 1.1;
      const nextZoom =
        deltaY < 0
          ? viewStateRef.current.zoom * zoomFactor
          : viewStateRef.current.zoom / zoomFactor;
      const clampedZoom = Math.min(Math.max(nextZoom, 0.1), 10);
      const zoomRatio = clampedZoom / viewStateRef.current.zoom;

      const newOffsetX = mouseX - (mouseX - viewStateRef.current.offset.x) * zoomRatio;
      const newOffsetY = mouseY - (mouseY - viewStateRef.current.offset.y) * zoomRatio;

      viewStateRef.current = { zoom: clampedZoom, offset: { x: newOffsetX, y: newOffsetY } };

      gsap.to(viewGroupRef.current, {
        duration: 0.1,
        ease: "power2.out",
        overwrite: "auto",
        attr: { transform: `translate(${newOffsetX}, ${newOffsetY}) scale(${clampedZoom})` },
      });

      props.onViewChange?.({ ...viewStateRef.current });
    },
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (dragState.current) {
        dragState.current.moved = true;
        updateDraggedElement(e.clientX, e.clientY);
      }
    };

    const handleMouseUp = () => {
      // 1. Finish Selection Drag
      if (dragState.current) {
        const { type, id, finalGridPos, moved } = dragState.current;
        const currentProps = propsRef.current;
        if (moved) {
          if (type === "label") {
            const updatedLabels = currentProps.labels.map((l) =>
              l.id === id ? { ...l, x: finalGridPos.x, y: finalGridPos.y } : l,
            );
            if (currentProps.onCommitParamsChange) {
              currentProps.onCommitParamsChange({ labels: updatedLabels });
            } else {
              currentProps.onParamsChange({ labels: updatedLabels });
            }
          } else if (type === "cell") {
            const updatedCells = currentProps.coloredCells.map((c) =>
              c.id === id ? { ...c, x: finalGridPos.x, y: finalGridPos.y } : c,
            );
            if (currentProps.onCommitParamsChange) {
              currentProps.onCommitParamsChange({ coloredCells: updatedCells });
            } else {
              currentProps.onParamsChange({ coloredCells: updatedCells });
            }
          }
        }
        dragState.current = null;
        document.body.style.cursor = getCursor();
      }

      // 2. Finish Painting
      paintState.current.isPainting = false;
      paintState.current.lastPainted = "";
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "default";
    };
  }, [getCursor, updateDraggedElement]);

  const handleContainerMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      updateContainerInteraction(e.clientX, e.clientY);
    },
    [updateContainerInteraction],
  );

  const handleContainerMouseLeave = useCallback(() => {
    if (panState.current.isPanning) {
      panState.current.isPanning = false;
      if (containerRef.current) containerRef.current!.style.cursor = getCursor();
    }
    paintState.current.isPainting = false;
    const previewPath = previewGroupRef.current?.children[0];
    if (previewPath) {
      gsap.set(previewPath, { attr: { visibility: "hidden" } });
    }
  }, [getCursor]);

  const handlePanMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest(".draggable-panel, .interactive-grid-element")) return;

      // Handle Pan
      if (props.activeTool === "select") {
        panState.current = {
          isPanning: true,
          start: {
            x: e.clientX - viewStateRef.current.offset.x,
            y: e.clientY - viewStateRef.current.offset.y,
          },
        };
        if (containerRef.current) containerRef.current.style.cursor = "grabbing";
        return;
      }

      // Handle Paint click (Start Drag Paint)
      if (props.activeTool === "paint" || props.activeTool === "text") {
        const { fromIso } = projection;
        const gridPos = fromIso(e.clientX, e.clientY);
        const gridX = Math.floor(gridPos.x);
        const gridY = Math.floor(gridPos.y);

        if (props.activeTool === "paint") {
          paintState.current.isPainting = true;
          paintState.current.lastPainted = `${gridX},${gridY}`;
          props.onGridInteraction(gridX, gridY, "click");
        } else {
          props.onGridInteraction(gridX, gridY, "click");
        }
      }
    },
    [props.activeTool, projection],
  );

  const handlePanMouseUp = useCallback(() => {
    panState.current.isPanning = false;
    paintState.current.isPainting = false;
    if (containerRef.current) containerRef.current.style.cursor = getCursor();
  }, [props.activeTool, getCursor]);

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      e.preventDefault();
      updateWheelZoom(e.clientX, e.clientY, e.deltaY);
    },
    [updateWheelZoom],
  );

  useEffect(() => {
    if (containerRef.current && !panState.current.isPanning) {
      containerRef.current.style.cursor = getCursor();
    }
  }, [props.activeTool, getCursor]);

  const handleElementMouseEnter = useCallback(
    (e: React.MouseEvent) => {
      if (props.activeTool !== "select") return;
      const target = e.currentTarget as SVGElement;
      if (target.tagName === "g") {
        gsap.to(target, { scale: 1.03, duration: 0.16, ease: "power2.out" });
      } else {
        gsap.to(target, {
          stroke: "var(--color-canvas-guide)",
          strokeWidth: 4 / viewStateRef.current.zoom,
          duration: 0.16,
          ease: "power2.out",
        });
      }
    },
    [props.activeTool],
  );

  const handleElementMouseLeave = useCallback(
    (e: React.MouseEvent) => {
      if (props.activeTool !== "select") return;
      const target = e.currentTarget as SVGElement;
      if (target.tagName === "g") {
        gsap.to(target, { scale: 1, duration: 0.16, ease: "power2.out" });
      } else {
        gsap.to(target, { stroke: "none", duration: 0.16, ease: "power2.out" });
      }
    },
    [props.activeTool],
  );

  const sortedColoredCells = useMemo(
    () => [...props.coloredCells].sort((a, b) => a.x + a.y - (b.x + b.y)),
    [props.coloredCells],
  );

  return (
    <div
      ref={containerRef}
      className="iso-canvas relative h-full w-full overflow-hidden"
      aria-label="Isometric grid canvas"
      onMouseDown={handlePanMouseDown}
      onMouseMove={handleContainerMouseMove}
      onMouseUp={handlePanMouseUp}
      onMouseLeave={handleContainerMouseLeave}
      onWheel={handleWheel}
    >
      <svg
        ref={internalSvgRef}
        width="100%"
        height="100%"
        style={{ backgroundColor: "var(--paper)", color: "var(--ink)" }}
        onClick={handleSvgClick}
      >
        <defs>
          <pattern
            id="iso-grid-halftone"
            width="0.2"
            height="0.2"
            patternUnits="userSpaceOnUse"
            patternTransform={
              projection.TILE_WIDTH > 0 && projection.TILE_HEIGHT > 0
                ? `matrix(${projection.TILE_WIDTH / 2} ${projection.TILE_HEIGHT / 2} ${-projection.TILE_WIDTH / 2} ${projection.TILE_HEIGHT / 2} 0 0)`
                : undefined
            }
          >
            <rect width="0.2" height="0.2" fill="var(--paper)" />
            <circle
              cx="0.1"
              cy="0.1"
              r="0.048"
              fill="var(--ink)"
              fillOpacity={props.halftoneOpacity}
            />
          </pattern>
        </defs>
        <g ref={viewGroupRef}>
          <g ref={groupRef}>
            <g
              ref={bgGridGroupRef}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
            >
              <path key="bg-y-lines" />
              <path key="bg-x-lines" />
            </g>
            <g ref={fillGroupRef} fill="url(#iso-grid-halftone)" stroke="none">
              <path key="fill-cells" />
            </g>
            <g
              id="selection-highlight-group"
              ref={selectionHighlightGroupRef}
              style={{ pointerEvents: "none" }}
            >
              <path
                style={{ visibility: "hidden" }}
                fill="none"
                stroke="var(--color-canvas-guide)"
                strokeWidth={3 / viewStateRef.current.zoom}
                strokeDasharray={`${6 / viewStateRef.current.zoom}`}
                vectorEffect="non-scaling-stroke"
              />
            </g>
            <g ref={coloredCellsGroupRef}>
              {sortedColoredCells.map((cell) => (
                <path
                  key={cell.id}
                  data-id={cell.id}
                  aria-label={`Colored cell ${cell.x},${cell.y}`}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    handleDragMouseDown("cell", cell.id, e);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    props.onCellDoubleClick(cell.id);
                  }}
                  onMouseEnter={handleElementMouseEnter}
                  onMouseLeave={handleElementMouseLeave}
                  className="interactive-grid-element"
                  style={{ cursor: props.activeTool === "select" ? "pointer" : "crosshair" }}
                />
              ))}
            </g>
            <g
              ref={mainGridLinesGroupRef}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
            >
              <path key="main-y-lines" />
              <path key="main-x-lines" />
            </g>
            <g ref={labelsGroupRef}>
              {props.labels.map((label) => (
                <g
                  key={label.id}
                  data-id={label.id}
                  aria-label={`Label ${label.text}`}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    handleDragMouseDown("label", label.id, e);
                  }}
                  onClick={(e) => handleLabelClick(label, e)}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    props.onLabelDoubleClick(label.id);
                  }}
                  onMouseEnter={handleElementMouseEnter}
                  onMouseLeave={handleElementMouseLeave}
                  className="interactive-grid-element"
                  style={{ cursor: "pointer" }}
                >
                  <text
                    fontFamily="'Departure Mono', ui-monospace, monospace"
                    fontWeight="400"
                    fontSize={`${11 / viewStateRef.current.zoom}`}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{
                      paintOrder: "stroke",
                      stroke: "var(--paper)",
                      strokeWidth: `${2.5 / viewStateRef.current.zoom}px`,
                      strokeLinecap: "butt",
                      strokeLinejoin: "miter",
                    }}
                  >
                    {label.text}
                  </text>
                </g>
              ))}
            </g>
            <g id="preview-group" ref={previewGroupRef} style={{ pointerEvents: "none" }}>
              <path style={{ visibility: "hidden" }} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
});

const MemoizedIsometricGrid = memo(IsometricGrid);
MemoizedIsometricGrid.displayName = "IsometricGrid";

export default MemoizedIsometricGrid;
