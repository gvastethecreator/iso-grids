export type LabelOrientation = "horizontal" | "top-x" | "top-y";

/**
 * Represents a text label on a grid cell.
 */
export interface CellLabel {
  /** Unique identifier for the label. */
  id: string;
  /** X coordinate on the grid. */
  x: number;
  /** Y coordinate on the grid. */
  y: number;
  /** Text content of the label. */
  text: string;
  /** Orientation of the label, affecting its rotation. */
  orientation: LabelOrientation;
  /** Text color. */
  color: string;
}

/**
 * Represents a single colored cell.
 */
export interface ColoredCell {
  /** Unique identifier for the cell. */
  id: string;
  /** X coordinate on the grid. */
  x: number;
  /** Y coordinate on the grid. */
  y: number;
  /** Fill color of the cell. */
  color: string;
}

/**
 * Configuration for the extended background grid.
 */
export interface BackgroundGrid {
  /** Whether the background grid is visible. */
  enabled: boolean;
  /** Opacity of the background grid (0 to 1). */
  opacity: number;
  /** How many cells the background grid extends beyond the main grid. */
  extension: number;
}

/**
 * Main interface encapsulating the entire state of the isometric grid.
 */
export interface GridParams {
  /** Grid width in number of cells. */
  width: number;
  /** Grid depth in number of cells. */
  depth: number;
  /** Projection angle (10 to 100). Affects visual "height". 50 is classic isometric. */
  projectionAngle: number;
  /** Grid line thickness in pixels. */
  lineThickness: number;
  /** Padding in pixels between grid and container edges. */
  padding: number;
  /** Grid line color. */
  lineColor: string;
  /** Default fill color for grid cells. */
  fillColor: string;
  /** Opacity of the isometric halftone fill, from 0 to 1. */
  halftoneOpacity: number;
  /** Background color of the SVG canvas. */
  backgroundColor: string;
  /** Array of all text labels on the grid. */
  labels: CellLabel[];
  /** Array of all colored cells on the grid. */
  coloredCells: ColoredCell[];
  /** Background grid configuration. */
  backgroundGrid: BackgroundGrid;
}

/**
 * Represents the view state of the canvas (pan and zoom).
 */
export interface ViewState {
  /** Current pan offset. */
  offset: { x: number; y: number };
  /** Current zoom level. */
  zoom: number;
}
