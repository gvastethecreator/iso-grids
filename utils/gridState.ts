import { z, type ZodIssue } from "zod";

import type { CellLabel, ColoredCell, GridParams, LabelOrientation } from "../types";

export const DEFAULT_GRID_PARAMS: GridParams = {
  width: 10,
  depth: 10,
  projectionAngle: 50,
  lineThickness: 1,
  padding: 40,
  lineColor: "#bbbbbb",
  fillColor: "#111111",
  halftoneOpacity: 0.1,
  backgroundColor: "#111111",
  labels: [],
  coloredCells: [],
  backgroundGrid: {
    enabled: true,
    opacity: 0.1,
    extension: 5,
  },
};

const HEX_COLOR_REGEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const labelOrientationSchema = z.enum(["horizontal", "top-x", "top-y"]);

const cellLabelSchema = z.object({
  id: z.string().min(1),
  x: z.number().finite(),
  y: z.number().finite(),
  text: z.string().max(200),
  orientation: labelOrientationSchema,
  color: z.string(),
});

const coloredCellSchema = z.object({
  id: z.string().min(1),
  x: z.number().finite(),
  y: z.number().finite(),
  color: z.string(),
});

const backgroundGridSchema = z.object({
  enabled: z.boolean(),
  opacity: z.number().finite(),
  extension: z.number().finite(),
});

const gridParamsSchema = z.object({
  width: z.number().finite(),
  depth: z.number().finite(),
  projectionAngle: z.number().finite(),
  lineThickness: z.number().finite(),
  padding: z.number().finite(),
  lineColor: z.string(),
  fillColor: z.string(),
  halftoneOpacity: z.number().finite().optional(),
  backgroundColor: z.string(),
  labels: z.array(cellLabelSchema),
  coloredCells: z.array(coloredCellSchema),
  backgroundGrid: backgroundGridSchema,
});

export interface GridStateParseSuccess {
  success: true;
  data: GridParams;
}

export interface GridStateParseFailure {
  success: false;
  message: string;
  issues: string[];
}

export type GridStateParseResult = GridStateParseSuccess | GridStateParseFailure;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function sanitizeColor(value: string, fallback: string): string {
  return HEX_COLOR_REGEX.test(value) ? value : fallback;
}

function sanitizeLabelOrientation(value: LabelOrientation): LabelOrientation {
  return labelOrientationSchema
    .catch(DEFAULT_GRID_PARAMS.labels[0]?.orientation ?? "horizontal")
    .parse(value);
}

function clampCoordinate(value: number, maxExclusive: number): number {
  return clamp(Math.round(value), 0, Math.max(0, maxExclusive - 1));
}

function sanitizeCellLabel(label: CellLabel, width: number, depth: number): CellLabel {
  return {
    ...label,
    id: label.id.trim() || crypto.randomUUID(),
    x: clampCoordinate(label.x, width),
    y: clampCoordinate(label.y, depth),
    text: label.text.trim().slice(0, 200) || "Label",
    orientation: sanitizeLabelOrientation(label.orientation),
    color: sanitizeColor(label.color, "#bbbbbb"),
  };
}

function sanitizeColoredCell(cell: ColoredCell, width: number, depth: number): ColoredCell {
  return {
    ...cell,
    id: cell.id.trim() || crypto.randomUUID(),
    x: clampCoordinate(cell.x, width),
    y: clampCoordinate(cell.y, depth),
    color: sanitizeColor(cell.color, DEFAULT_GRID_PARAMS.fillColor),
  };
}

export function mergeGridParams(current: GridParams, updates: Partial<GridParams>): GridParams {
  return {
    ...current,
    ...updates,
    backgroundGrid: {
      ...current.backgroundGrid,
      ...updates.backgroundGrid,
    },
  };
}

export function sanitizeGridParams(input: Partial<GridParams> | GridParams): GridParams {
  const merged = mergeGridParams(DEFAULT_GRID_PARAMS, input);
  const width = clamp(Math.round(merged.width), 1, 256);
  const depth = clamp(Math.round(merged.depth), 1, 256);

  return {
    width,
    depth,
    projectionAngle: clamp(merged.projectionAngle, 10, 100),
    lineThickness: clamp(merged.lineThickness, 0.1, 10),
    padding: clamp(Math.round(merged.padding), 0, 400),
    lineColor: sanitizeColor(merged.lineColor, DEFAULT_GRID_PARAMS.lineColor),
    fillColor: sanitizeColor(merged.fillColor, DEFAULT_GRID_PARAMS.fillColor),
    halftoneOpacity: clamp(merged.halftoneOpacity ?? DEFAULT_GRID_PARAMS.halftoneOpacity, 0, 1),
    backgroundColor: sanitizeColor(merged.backgroundColor, DEFAULT_GRID_PARAMS.backgroundColor),
    labels: merged.labels.map((label) => sanitizeCellLabel(label, width, depth)),
    coloredCells: merged.coloredCells.map((cell) => sanitizeColoredCell(cell, width, depth)),
    backgroundGrid: {
      enabled: merged.backgroundGrid.enabled,
      opacity: clamp(merged.backgroundGrid.opacity, 0, 1),
      extension: clamp(Math.round(merged.backgroundGrid.extension), 0, 100),
    },
  };
}

export function parseGridState(input: unknown): GridStateParseResult {
  const parsed = gridParamsSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "El archivo JSON no cumple el esquema esperado.",
      issues: parsed.error.issues.map(
        (issue: ZodIssue) => `${issue.path.join(".") || "<root>"}: ${issue.message}`,
      ),
    };
  }

  return {
    success: true,
    data: sanitizeGridParams(parsed.data),
  };
}

export function parseGridStateJson(jsonText: string): GridStateParseResult {
  try {
    const parsed = JSON.parse(jsonText) as unknown;
    return parseGridState(parsed);
  } catch {
    return {
      success: false,
      message: "El archivo no contiene JSON válido.",
      issues: ["json: no se pudo interpretar el contenido."],
    };
  }
}
