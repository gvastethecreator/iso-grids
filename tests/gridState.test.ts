import { describe, expect, it } from "vitest";

import {
  DEFAULT_GRID_PARAMS,
  parseGridState,
  parseGridStateJson,
  sanitizeGridParams,
} from "../utils/gridState";

describe("gridState", () => {
  it("sanitizeGridParams aplica clamps y colores por defecto", () => {
    const sanitized = sanitizeGridParams({
      ...DEFAULT_GRID_PARAMS,
      width: 0,
      depth: 999,
      projectionAngle: 300,
      lineThickness: -4,
      padding: -20,
      lineColor: "nope",
      fillColor: "also-nope",
      halftoneOpacity: 4,
      backgroundColor: "bad-color",
      backgroundGrid: {
        enabled: true,
        opacity: 5,
        extension: 999,
      },
      labels: [
        {
          id: "",
          x: -5,
          y: 999,
          text: "",
          orientation: "horizontal",
          color: "broken",
        },
      ],
      coloredCells: [
        {
          id: "",
          x: 999,
          y: -3,
          color: "broken",
        },
      ],
    });

    expect(sanitized.width).toBe(1);
    expect(sanitized.depth).toBe(256);
    expect(sanitized.projectionAngle).toBe(100);
    expect(sanitized.lineThickness).toBe(0.1);
    expect(sanitized.padding).toBe(0);
    expect(sanitized.lineColor).toBe(DEFAULT_GRID_PARAMS.lineColor);
    expect(sanitized.fillColor).toBe(DEFAULT_GRID_PARAMS.fillColor);
    expect(sanitized.halftoneOpacity).toBe(1);
    expect(sanitized.backgroundColor).toBe(DEFAULT_GRID_PARAMS.backgroundColor);
    expect(sanitized.backgroundGrid.opacity).toBe(1);
    expect(sanitized.backgroundGrid.extension).toBe(100);
    expect(sanitized.labels[0].text).toBe("Label");
    expect(sanitized.labels[0].color).toBe("#bbbbbb");
    expect(sanitized.labels[0].x).toBe(0);
    expect(sanitized.labels[0].y).toBe(255);
    expect(sanitized.coloredCells[0].x).toBe(0);
    expect(sanitized.coloredCells[0].y).toBe(0);
    expect(sanitized.coloredCells[0].color).toBe(DEFAULT_GRID_PARAMS.fillColor);
    expect(sanitized.labels[0].id).not.toBe("");
    expect(sanitized.coloredCells[0].id).not.toBe("");
  });

  it("parseGridState rechaza esquemas inválidos con detalle", () => {
    const result = parseGridState({
      width: 10,
      depth: 10,
      projectionAngle: 50,
      lineThickness: 1,
      padding: 40,
      lineColor: "#000000",
      fillColor: "#111111",
      backgroundColor: "#222222",
      labels: "oops",
      coloredCells: [],
      backgroundGrid: { enabled: true, opacity: 0.1, extension: 5 },
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain("esquema esperado");
      expect(result.issues.some((issue) => issue.includes("labels"))).toBe(true);
    }
  });

  it("parseGridStateJson rechaza JSON inválido", () => {
    const result = parseGridStateJson("{ definitely not json }");

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain("JSON válido");
      expect(result.issues).toContain("json: no se pudo interpretar el contenido.");
    }
  });

  it("parseGridStateJson acepta JSON válido y devuelve datos saneados", () => {
    const result = parseGridStateJson(
      JSON.stringify({
        width: 12,
        depth: 8,
        projectionAngle: 50,
        lineThickness: 1,
        padding: 40,
        lineColor: "#123456",
        fillColor: "#654321",
        backgroundColor: "#000000",
        labels: [
          {
            id: "label-1",
            x: 30,
            y: -10,
            text: "  Hola  ",
            orientation: "top-y",
            color: "#ffffff",
          },
        ],
        coloredCells: [
          {
            id: "cell-1",
            x: 50,
            y: 50,
            color: "#abcdef",
          },
        ],
        backgroundGrid: {
          enabled: true,
          opacity: 0.4,
          extension: 8,
        },
      }),
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.width).toBe(12);
      expect(result.data.depth).toBe(8);
      expect(result.data.halftoneOpacity).toBe(0.1);
      expect(result.data.labels[0]).toMatchObject({
        id: "label-1",
        x: 11,
        y: 0,
        text: "Hola",
        orientation: "top-y",
        color: "#ffffff",
      });
      expect(result.data.coloredCells[0]).toMatchObject({
        id: "cell-1",
        x: 11,
        y: 7,
        color: "#abcdef",
      });
    }
  });
});
